use crate::{
    Result,
    host::*,
    lnbits::extension::{host as wit, utils_currencies as fiat},
    model::*,
};
use serde_json::{Value, json};

pub fn wallets(_: Value) -> Result {
    Ok(json!(
        wit::list_user_wallets(&wit::WalletsRequest { wallet_type: None })
            .wallets
            .into_iter()
            .filter(|w| w.wallet_type == "lightning")
            .map(|w| json!({"value":w.id,"label":w.name}))
            .collect::<Vec<_>>()
    ))
}
pub fn currencies(_: Value) -> Result {
    Ok(json!(fiat::list_currencies().currencies))
}
pub fn settings(_: Value) -> Result {
    Ok(json!(preferences()?))
}
pub fn save_settings(v: Value) -> Result {
    let current = single::<Value>("preferences", json!({}), None)?;
    let owner_key = current
        .as_ref()
        .and_then(|p| p["id"].as_str())
        .map(str::to_string)
        .unwrap_or_else(id);
    let next = Settings::parse(v, &fiat::list_currencies().currencies, timestamp())?;
    set(
        "preferences",
        &json!({"id":owner_key,"data":json!(next).to_string()}),
    )?;
    Ok(json!(next))
}
pub fn read_order(v: Value) -> Result {
    Ok(order(key(&v, "order_id")?, None)?.owner())
}
pub fn tracking(v: Value) -> Result {
    let o = order(key(&v, "order_id")?, None)?;
    Ok(o.tracking(&preferences()?))
}
pub fn list_orders(v: Value) -> Result {
    let sort = v["sortby"].as_str().unwrap_or("created_at");
    if !matches!(
        sort,
        "source"
            | "tpos_name"
            | "amount_msat"
            | "created_at"
            | "updated_at"
            | "shipped"
            | "paid"
            | "email"
            | "address"
            | "id"
    ) {
        return Err("Invalid sort field.");
    }
    let mut filters = json!({});
    for flag in ["paid", "shipped"] {
        if let Some(value) = v[flag].as_str() {
            filters[flag] = json!(value.parse::<bool>().map_err(|_| "Invalid filter.")?);
        }
    }
    for field in ["created_at", "updated_at"] {
        if let Some(value) = v[field].as_str() {
            filters[field] = json!(normalize_date(value)?)
        }
    }
    let search = v["search"].as_str().unwrap_or("");
    if search.len() > 256 {
        return Err("Search too long.");
    }
    let limit = parameter(&v, "limit", 10)?;
    if !(1..=100).contains(&limit) {
        return Err("Page limit must be 1 to 100.");
    }
    let page = wit::storage_get_paginated(&wit::StoragePaginatedRequest {
        tx_id: None,
        table: "orders".into(),
        filters_json: filters.to_string(),
        search: search.into(),
        search_fields: [
            "source",
            "tpos_id",
            "tpos_name",
            "payment_hash",
            "checking_id",
            "address",
            "email",
            "phone",
        ]
        .iter()
        .map(|s| s.to_string())
        .collect(),
        sort_by: sort.into(),
        descending: v["direction"] != "asc",
        limit,
        offset: parameter(&v, "offset", 0)?,
    });
    let rows: Vec<Value> =
        serde_json::from_str(&page.rows_json).map_err(|_| "Invalid stored page.")?;
    let data: Vec<_> = rows
        .iter()
        .map(|row| {
            let mut row = row.clone();
            let data = row.as_object_mut().ok_or("Invalid row.")?;
            for key in ["payment_hash", "checking_id", "data", "phone"] {
                data.remove(key);
            }
            Ok(row)
        })
        .collect::<Result<_>>()?;
    Ok(json!({"data":data,"total":page.total}))
}
pub fn create_order(v: Value) -> Result {
    let mut sale = Sale::parse(v)?;
    let config = preferences()?;
    if let Some(currency) = &config.fiat_denomination
        && sale.fiat_amount.is_none()
    {
        let value = fiat::sats_to_fiat(&fiat::Conversion {
            currency: currency.clone(),
            amount: sale.amount_msat as f64 / 1000.0,
        });
        sale.apply_rate(value.amount, currency)?;
    }
    let (mut o, new) = transaction(|tx| {
        let mut receipt = receipt(&sale.payment_hash, tx)?;
        if !receipt.order_id.is_empty() {
            let previous = order(&receipt.order_id, Some(tx))?;
            if !sale.same_payment(&previous.sale) {
                return Err("Payment reference already in use.");
            }
            return Ok((previous, false));
        }
        let verified = receipt.verify(&sale)?;
        let o = Order::new(id(), sale, &config, verified, timestamp());
        receipt.order_id = o.id.clone();
        set_in("receipts", &receipt, Some(tx))?;
        set_in("orders", &o.row(), Some(tx))?;
        Ok((o, true))
    })?;
    if new && !config.owner_channels.is_empty() {
        // A crash leaves a durable reservation. A retried POST must not send twice.
        let message = format!(
            "New {} order • {} sats • /ext/orderdesk/{}",
            o.sale.source,
            o.sale.amount_msat / 1000,
            o.id
        );
        for channel in config.owner_channels {
            if !wit::notifications_send_user_notification(&wit::SendUserNotificationRequest {
                type_: channel,
                message: message.clone(),
            })
            .queued
            {
                return Err("Order saved. Notification status uncertain.");
            }
        }
        o.owner_alert = "queued".into();
        set("orders", &o.row())?;
    }
    Ok(o.owner())
}
pub fn update_order(v: Value) -> Result {
    let mut o = order(key(&v, "order_id")?, None)?;
    let mut next = Sale::parse(v)?;
    if !o.sale.same_payment(&next) || o.sale.paid != next.paid {
        return Err("Payment fields cannot be changed here.");
    }
    let now = timestamp();
    o.ship(next.shipped, &preferences()?, now.clone());
    next.created_at = o.sale.created_at;
    o.sale = next;
    o.updated_at = now;
    set("orders", &o.row())?;
    Ok(o.owner())
}
pub fn delete_order(v: Value) -> Result {
    let o = order(key(&v, "order_id")?, None)?;
    // Preserve the receipt index so a delayed retry cannot resurrect the order.
    remove("orders", &o.id)?;
    Ok(json!({"success":true,"message":"Orders Deleted"}))
}
pub fn shipping(v: Value) -> Result {
    let mut o = order(key(&v, "order_id")?, None)?;
    o.ship(
        v["shipped"].as_bool().ok_or("Supply a shipping status.")?,
        &preferences()?,
        timestamp(),
    );
    set("orders", &o.row())?;
    Ok(o.owner())
}
pub fn paid(v: Value) -> Result {
    let hash = key(&v, "payment_hash")?;
    let receipt: Receipt =
        single("receipts", json!({"payment_hash":hash}), None)?.ok_or("Record not found.")?;
    let o = order(&receipt.order_id, None)?;
    let paid = v["paid"].as_bool().ok_or("Supply a payment status.")?;
    if paid != receipt.verify(&o.sale)? {
        return Err("Status requires a matching settled invoice.");
    }
    Ok(o.owner())
}
pub fn record_payment(event: Value) -> Result {
    let Some(proof) = Proof::event(&event)? else {
        return Ok(json!({"matched":false}));
    };
    let hash = key(&event, "paymentHash")?;
    transaction(|tx| {
        let mut receipt = receipt(hash, tx)?;
        if !receipt.observe(proof)? {
            return Ok(json!({"duplicate":true}));
        }
        if !receipt.order_id.is_empty() {
            let mut o = order(&receipt.order_id, Some(tx))?;
            o.sale.paid = receipt.verify(&o.sale)?;
            o.updated_at = timestamp();
            set_in("orders", &o.row(), Some(tx))?;
        }
        set_in("receipts", &receipt, Some(tx))?;
        Ok(json!({"matched":!receipt.order_id.is_empty()}))
    })
}
fn preferences() -> Result<Settings> {
    let Some(p) = single::<Value>("preferences", json!({}), None)? else {
        return Ok(Settings::default());
    };
    serde_json::from_str(p["data"].as_str().unwrap_or_default()).map_err(|_| "Invalid settings.")
}
fn order(id: &str, tx: Option<&str>) -> Result<Order> {
    Order::read(&get_in("orders", id, tx)?)
}
fn receipt(hash: &str, tx: &str) -> Result<Receipt> {
    Ok(
        single("receipts", json!({"payment_hash":hash}), Some(tx))?.unwrap_or_else(|| Receipt {
            id: id(),
            payment_hash: hash.into(),
            order_id: String::new(),
            proof: String::new(),
        }),
    )
}
fn parameter(v: &Value, name: &str, default: u32) -> Result<u32> {
    if v[name].is_null() {
        return Ok(default);
    }
    key(v, name)?.parse().map_err(|_| "Invalid pagination.")
}
