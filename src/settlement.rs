//! Settlement evidence is read only from authenticated host calls. The HTTP
//! payload can select an existing order or checkout, never supply a receipt.
use crate::{
    Result,
    lnbits::extension::host as wit,
    model::{Proof, Sale, is_hash, key},
};
use serde_json::{Value, json};

pub fn lightning(sale: &Sale, wallet: &str, terminal: Option<&str>) -> Result<Proof> {
    if !is_hash(&sale.payment_hash) || !matches!(sale.source.as_str(), "webshop" | "tpos") {
        return Err("A Lightning reference is required.");
    }
    // A wallet history row carries the tag but not the TPoS terminal.
    // Require explicit merchant confirmation for this one field.
    if sale.tpos_id.as_deref() != terminal {
        return Err("Confirm the TPoS terminal before reconciling.");
    }
    let status = wit::refresh_payment(&wit::RefreshPaymentRequest {
        wallet_id: wallet.into(),
        checking_id: sale.checking_id.clone(),
    });
    check_status(sale, &status)?;
    let mut cursor = None;
    for _ in 0..8 {
        let page = wit::list_payments(&wit::HistoryRequest {
            wallet_id: wallet.into(),
            direction: "incoming".into(),
            status: "success".into(),
            tag: sale.source.clone(),
            limit: 100,
            cursor,
        });
        if page.items.iter().any(|item| matches_income(sale, item)) {
            return Ok(Proof {
                checking_id: status.checking_id,
                amount_msat: sale.amount_msat,
                source: sale.source.clone(),
                tpos_id: sale.tpos_id.clone(),
                wallet: wallet.into(),
            });
        }
        cursor = page.next_cursor;
        if cursor.is_none() {
            break;
        }
    }
    Err("No matching incoming payment in the first 800 settled receipts for this source.")
}

fn check_status(sale: &Sale, status: &wit::RefreshPaymentResponse) -> Result<()> {
    if status.pending
        || !status.success
        || status.status != "success"
        || status.payment_hash != sale.payment_hash
        || status.checking_id != sale.checking_id
        || status.amount_msat != sale.amount_msat as u64
    {
        return Err("Payment status does not match this order.");
    }
    Ok(())
}

fn matches_income(sale: &Sale, row: &wit::HistoryItem) -> bool {
    row.payment_hash == sale.payment_hash
        && row.amount_msat == sale.amount_msat
        && row.status == "success"
        && row.tag.as_deref() == Some(&sale.source)
}

pub fn checkout_id(value: &str) -> bool {
    value.strip_prefix("sale__").is_some_and(|suffix| {
        suffix.len() == 16
            && suffix
                .bytes()
                .all(|c| c.is_ascii_alphanumeric() || c == b'_')
    })
}

pub fn pos(id: &str) -> Result<(Sale, Proof)> {
    if !checkout_id(id) {
        return Err("Invalid POS checkout ID.");
    }
    let response = wit::extension_api_request(&wit::ExtensionRequest {
        extension_id: "pos".into(),
        method: "GET".into(),
        path: format!("/sales/{id}"),
        body: None,
    });
    if response.status_code != 200 {
        return Err("The owner POS receipt is unavailable.");
    }
    let envelope: Value =
        serde_json::from_str(&response.body).map_err(|_| "Invalid POS response.")?;
    parse_pos(id, &envelope)
}

fn parse_pos(id: &str, envelope: &Value) -> Result<(Sale, Proof)> {
    let c = &envelope["data"];
    if envelope["ok"] != true || c["id"] != id || c["status"] != "paid" {
        return Err("Reconcile the sale in POS before importing.");
    }
    let terminal = key(c, "terminal_id")?;
    let wallet = key(c, "wallet_id")?;
    let sats = c["amount_sat"]
        .as_u64()
        .filter(|n| (1..=1_000_000_000).contains(n))
        .ok_or("Invalid sale amount.")?;
    let (reference, amount) = match c["method"].as_str() {
        Some("onchain") => {
            check_chain(&c["onchain"], sats)?;
            (id, sats * 1000)
        }
        Some("lightning" | "fiat") => {
            let hash = key(c, "payment_hash")?;
            let amount = c["amount_msat"].as_u64().ok_or("Missing payment amount.")?;
            if !is_hash(hash) || (c["method"] == "lightning" && amount != sats * 1000) {
                return Err("Invalid POS invoice.");
            }
            (hash, amount)
        }
        _ => return Err("Unsupported payment method."),
    };
    let created = c["created_at"]
        .as_i64()
        .filter(|t| *t > 0)
        .and_then(|t| chrono::DateTime::from_timestamp(t, 0))
        .ok_or("Invalid checkout time.")?;
    let cart = &c["sale"];
    // POS already includes tax and tips in total_minor. The provider can
    // settle a fiat sale at a different rate, so use its actual invoice msat.
    if cart["items"].as_array().is_none_or(Vec::is_empty)
        || (cart["currency"] == "sat" && cart["total_minor"].as_u64() != Some(sats))
    {
        return Err("Invalid POS cart total.");
    }
    let sale = Sale::from_pos(json!({
        "source":"pos", "payment_hash":reference, "checking_id":id,
        "amount_msat":amount, "fee_msat":0, "paid_in_fiat":c["method"]=="fiat",
        "tpos_id":terminal, "tpos_name":c["terminal_name"],
        "currency":cart["currency"], "exchange_rate":cart["exchange_rate"], "items":cart["items"], "tax_included":cart["tax_inclusive"],
        "memo":cart["note"], "created_at":created.to_rfc3339()
    }))?;
    let proof = Proof {
        source: sale.source.clone(),
        checking_id: id.into(),
        wallet: wallet.into(),
        amount_msat: sale.amount_msat,
        tpos_id: Some(terminal.into()),
    };
    Ok((sale, proof))
}

// Only the authenticated POS response may select the zero-confirmation policy.
fn check_chain(chain: &Value, due: u64) -> Result<()> {
    let amount = |field: &str| chain[field].as_u64().ok_or("Invalid on-chain receipt.");
    let received = amount("received_sat")?;
    let confirmed = amount("confirmed_sat")?;
    let pending = amount("unconfirmed_sat")?;
    let zero_conf = chain["zero_conf"]
        .as_bool()
        .ok_or("Missing confirmation policy.")?;
    key(chain, "address")?;
    key(chain, "network")?;
    if chain["status_available"] != true
        || amount("checked_at")? == 0
        || confirmed.checked_add(pending) != Some(received)
        || (if zero_conf { received } else { confirmed }) < due
    {
        return Err("On-chain balance has not reached the POS confirmation threshold.");
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::{Order, Receipt, Settings};

    const ID: &str = "sale__x23456789ABCd_0G";

    fn receipt() -> Value {
        json!({"ok":true,"data":{
            "id":ID,"terminal_id":"pos__cart","terminal_name":"Coffee","wallet_id":"merchant",
            "status":"paid","method":"onchain","amount_sat":350,"created_at":1_790_000_000,
            "amount_msat":0, "payment_hash":"", "payment_request":"bitcoin:test",
            "sale":{"currency":"sat","items":[{"product_id":"","title":"Beans","quantity":2,
                "note":"","price_minor":150,"subtotal_minor":300,"tax_minor":30}],
                "exchange_rate":1,"tax_inclusive":false,"subtotal_minor":300,
                "tip_minor":20,"tax_minor":30,"total_minor":350,"note":""},
            "onchain":{"address":"test","network":"regtest","confirmed_sat":350,
                "received_sat":350,"unconfirmed_sat":0,"checked_at":1_790_000_005,
                "zero_conf":false,"status_available":true}
        }})
    }

    #[test]
    fn import_is_bound_to_owner_receipt_and_does_not_disclose_identifiers() {
        assert!(checkout_id(ID));
        for id in [
            "sale__",
            "sale__abcdefghijklmn/o",
            "sale__abcdefghijklmn?o",
            "sale__abcdefghijklmn%o",
        ] {
            assert!(!checkout_id(id));
        }
        let (sale, proof) = parse_pos(ID, &receipt()).unwrap();
        assert_eq!(sale.amount_msat, 350000);
        assert!(Sale::parse(json!(sale)).is_err());
        let mut r = Receipt {
            id: "r".into(),
            order_id: "o".into(),
            payment_hash: ID.into(),
            proof: String::new(),
        };
        assert!(r.observe(proof.clone()).unwrap());
        assert!(!r.observe(proof).unwrap());
        assert!(r.verify(&sale).unwrap());
        let mut order = Order::new(
            "o".into(),
            sale,
            &Settings::default(),
            false,
            "today".into(),
        );
        assert!(order.reconcile(&r).unwrap());
        assert!(!order.reconcile(&r).unwrap());
        let public = order.tracking(&Settings::default()).to_string();
        for secret in [ID, "pos__cart", "merchant", "regtest"] {
            assert!(!public.contains(secret));
        }
        order.sale.amount_msat += 1;
        assert!(r.verify(&order.sale).is_err());
    }

    #[test]
    fn reject_unverified_checkout_data() {
        for (field, bad) in [
            ("id", json!("different")),
            ("status", json!("pending")),
            ("method", json!("cash")),
            ("wallet_id", json!("")),
            ("terminal_id", Value::Null),
            ("amount_sat", json!(0)),
            ("amount_sat", json!(351)),
            ("amount_sat", json!(u64::MAX)),
            ("onchain", Value::Null),
            ("created_at", json!(-1)),
        ] {
            let mut row = receipt();
            row["data"][field] = bad;
            assert!(parse_pos(ID, &row).is_err(), "{field}");
        }
        let mut row = receipt();
        row["ok"] = json!(false);
        assert!(parse_pos(ID, &row).is_err());
    }

    #[test]
    fn respect_confirmation_policy_and_reject_inconsistent_totals() {
        let mut row = receipt();
        row["data"]["onchain"]["confirmed_sat"] = json!(290);
        row["data"]["onchain"]["unconfirmed_sat"] = json!(60);
        assert!(parse_pos(ID, &row).is_err());
        row["data"]["onchain"]["zero_conf"] = json!(true);
        assert!(parse_pos(ID, &row).is_ok());
        for (key, value) in [
            ("address", json!("")),
            ("network", Value::Null),
            ("checked_at", json!(0)),
            ("status_available", json!(false)),
            ("received_sat", json!(349)),
            ("unconfirmed_sat", json!(u64::MAX)),
            ("zero_conf", Value::Null),
        ] {
            let mut invalid = row.clone();
            invalid["data"]["onchain"][key] = value;
            assert!(parse_pos(ID, &invalid).is_err(), "{key}");
        }
    }

    #[test]
    fn total_includes_taxes_and_tips_once_and_accepts_custom_items() {
        let mut row = receipt();
        row["data"]["sale"]["items"][0]["product_id"] = Value::Null;
        let (sale, _) = parse_pos(ID, &row).unwrap();
        assert_eq!(sale.amount_msat, 350000);
        assert_eq!(sale.items[0]["quantity"], 2);
        assert_eq!(sale.tax_included, Some(false));
        row["data"]["sale"]["total_minor"] = json!(330);
        assert!(parse_pos(ID, &row).is_err());
    }

    #[test]
    fn lightning_import_requires_hash_and_exact_amount() {
        let mut row = receipt();
        row["data"]["method"] = json!("lightning");
        row["data"]["amount_msat"] = json!(350000);
        assert!(parse_pos(ID, &row).is_err());
        row["data"]["payment_hash"] = json!("a".repeat(64));
        let (sale, _) = parse_pos(ID, &row).unwrap();
        assert_eq!(sale.payment_hash, "a".repeat(64));
        assert_eq!(sale.checking_id, ID);
        row["data"]["amount_msat"] = json!(350001);
        assert!(parse_pos(ID, &row).is_err());
    }

    #[test]
    fn recovered_status_and_income_must_both_match() {
        let sale = Sale::parse(json!({"source":"webshop","payment_hash":"a".repeat(64),
            "checking_id":"invoice","amount_msat":1501,"fee_msat":0}))
        .unwrap();
        let mut status = wit::RefreshPaymentResponse {
            checking_id: "invoice".into(),
            payment_hash: sale.payment_hash.clone(),
            status: "success".into(),
            amount_msat: 1501,
            fee_msat: 0,
            pending: false,
            success: true,
        };
        assert!(check_status(&sale, &status).is_ok());
        status.pending = true;
        assert!(check_status(&sale, &status).is_err());
        status.pending = false;
        status.checking_id = "different".into();
        assert!(check_status(&sale, &status).is_err());
        status.checking_id = sale.checking_id.clone();
        status.amount_msat += 1;
        assert!(check_status(&sale, &status).is_err());
        let mut incoming = wit::HistoryItem {
            payment_hash: sale.payment_hash.clone(),
            amount_msat: 1501,
            status: "success".into(),
            tag: Some("webshop".into()),
        };
        assert!(matches_income(&sale, &incoming));
        incoming.amount_msat = -1501;
        assert!(!matches_income(&sale, &incoming));
        incoming.amount_msat = 1501;
        incoming.tag = Some("tpos".into());
        assert!(!matches_income(&sale, &incoming));
        incoming.tag = Some("webshop".into());
        incoming.payment_hash = "b".repeat(64);
        assert!(!matches_income(&sale, &incoming));
        incoming.payment_hash = sale.payment_hash.clone();
        incoming.status = "pending".into();
        assert!(!matches_income(&sale, &incoming));
    }
}
