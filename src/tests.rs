use crate::model::*;
use serde_json::{Value, json};
fn data() -> Value {
    json!({
        "source":"webshop","payment_hash":"a".repeat(64),"checking_id":"invoice","amount_msat":1501,
        "fee_msat":-6,"items":[{"name":"Beans","quantity":"2","weight_grams":125,"note":"private","api_key":"private"}],
        "address":"private","email":"private@example.com","phone":"private","npub":"private","notes":{"note":"private"},"paid":true
    })
}
fn settled() -> Value {
    json!({"extra":{"tag":"webshop"},"amount":1501,"pending":false,"paymentHash":"a".repeat(64),"checkingId":"invoice","walletId":"wallet","status":"success"})
}
fn order() -> Order {
    Order::new(
        "order".into(),
        Sale::parse(data()).unwrap(),
        &Settings::default(),
        false,
        "today".into(),
    )
}
#[test]
fn weight_and_exact_amount() {
    let mut sale = Sale::parse(data()).unwrap();
    assert_eq!(sale.weight.unwrap_or_default(), "250 g");
    sale.weight = None;
    sale.apply_rate(12.125, "USD").unwrap();
    assert_eq!(sale.fiat_amount, Some(12.12));
    assert_eq!(sale.amount_msat, 1501);
    assert!(sale.apply_rate(f64::INFINITY, "USD").is_err());
}
#[test]
fn reject_invalid_payloads() {
    for (field, value) in [
        ("amount_msat", json!(-1)),
        ("amount_msat", json!(0)),
        ("amount_msat", json!(1.1)),
        ("amount_msat", json!(9007199254740992_i64)),
        ("source", json!("tpos")),
        ("source", json!("other")),
        ("checking_id", json!("")),
        ("payment_hash", json!("test")),
        ("email", json!("a@b.c\rBcc: spam")),
        ("created_at", json!("today")),
        ("items", json!([{"quantity":0}])),
        ("items", json!([{"weight_grams":-2}])),
        ("items", json!([{"quantity":999999999}])),
    ] {
        let mut data = data();
        data[field] = value;
        assert!(Sale::parse(data).is_err(), "{field}");
    }
}
#[test]
fn payment_authority_and_views() {
    let o = order();
    assert!(!o.sale.paid);
    let public = o.tracking(&Settings::default());
    assert_eq!(public["items"][0], json!({"name":"Beans","quantity":2}));
    for forbidden in [
        "private",
        "invoice",
        "payment_hash",
        "checking_id",
        "address\":\"private",
        "note",
        "api_key",
    ] {
        assert!(!public.to_string().contains(forbidden), "{forbidden}");
    }
    assert_eq!(o.owner()["email"], "private@example.com");
    assert!(o.owner()["payment_hash"].is_null() && o.owner()["checking_id"].is_null());
    let saved = Order::read(&o.row()).unwrap();
    assert_eq!(o.owner(), saved.owner());
}
#[test]
fn receipts_are_single_use() {
    let mut r = Receipt {
        id: "id".into(),
        payment_hash: "a".repeat(64),
        order_id: "id".into(),
        proof: String::new(),
    };
    let proof = Proof::event(&settled()).unwrap().unwrap();
    let mut s = order().sale;
    assert!(!r.verify(&s).unwrap());
    assert!(r.observe(proof.clone()).unwrap());
    assert!(!r.observe(proof.clone()).unwrap());
    assert!(r.verify(&s).unwrap());
    for name in ["amount", "hash", "checking", "source", "tpos"] {
        s = order().sale;
        match name {
            "amount" => s.amount_msat += 1,
            "hash" => s.payment_hash = "b".repeat(64),
            "checking" => s.checking_id = "other".into(),
            "source" => s.source = "tpos".into(),
            _ => s.tpos_id = Some("other".into()),
        }
        assert!(r.verify(&s).is_err(), "{name}");
    }
    assert!(
        r.observe(Proof {
            wallet: "other".into(),
            ..proof
        })
        .is_err()
    );
}
#[test]
fn incoming_events_only() {
    for (name, value) in [
        ("amount", json!(-1501)),
        ("amount", json!(0)),
        ("walletId", json!("")),
        ("pending", json!(true)),
        ("status", json!("failed")),
        ("extension", json!("unrelated")),
    ] {
        let mut event = settled();
        event[name] = value;
        assert!(Proof::event(&event).is_err());
    }
    let mut event = settled();
    event["extra"]["tag"] = json!("other");
    assert!(Proof::event(&event).unwrap().is_none());
}
#[test]
fn one_notice_per_shipping_transition() {
    let mut o = order();
    assert!(
        o.received_message
            .unwrap_or_default()
            .ends_with("/ext/orderdesk/order")
    );
    o.received_message = None;
    o.ship(true, &Settings::default(), "today".into());
    let previous = o.shipped_message.clone();
    let settings = Settings {
        message_order_shipped: Some("Posted".into()),
        ..Settings::default()
    };
    o.ship(true, &settings, "tomorrow".into());
    assert_eq!(o.updated_at, "today");
    assert_eq!(o.shipped_message, previous);
    o.ship(false, &settings, "tomorrow".into());
    o.ship(true, &settings, "later".into());
    assert_eq!(o.shipped_message.unwrap(), "Posted /ext/orderdesk/order");
}
#[test]
fn settings_and_normalization() {
    let v = json!({"email":"a@example.net, b@example.net","owner_channels":["email","email"],"fiat_denomination":" usd "});
    let settings = Settings::parse(v.clone(), &["USD".into()], String::new()).unwrap();
    assert_eq!(settings.owner_channels, ["email"]);
    assert!(
        Settings::parse(
            json!({"tracking_origin":"https://evil.example/redirect?"}),
            &[],
            String::new()
        )
        .is_err()
    );
    let origin = Settings::parse(
        json!({"tracking_origin":"https://shop.example"}),
        &[],
        String::new(),
    )
    .unwrap();
    let mut current = order();
    current.ship(true, &origin, "later".into());
    assert!(
        current
            .shipped_message
            .unwrap()
            .ends_with("https://shop.example/ext/orderdesk/order")
    );
    assert!(Settings::parse(v, &[], String::new()).is_err());
    assert!(Settings::parse(json!({"email":"plain"}), &[], String::new()).is_err());
    assert_eq!(
        normalize_date("2026-04-03T11:10:00+02:00").unwrap(),
        "2026-04-03T09:10:00.000000Z"
    );
}

#[test]
fn reserve_direct_alerts_once_without_public_delivery_details() {
    let mut o = order();
    let mut settings = Settings {
        email: Some("merchant@example.com".into()),
        telegram: Some("123".into()),
        ..Settings::default()
    };
    assert!(crate::alerts::reserve(&mut o, &settings, true).is_empty());
    settings.direct_notifications = true;
    assert_eq!(crate::alerts::reserve(&mut o, &settings, true).len(), 3);
    assert_eq!(o.deliveries["received.nostr"], "invalid");
    assert!(crate::alerts::reserve(&mut o, &settings, true).is_empty());
    o.ship(true, &settings, "now".into());
    assert_eq!(crate::alerts::reserve(&mut o, &settings, false).len(), 1);
    let mut stored = Order::read(&o.row()).unwrap();
    assert!(crate::alerts::reserve(&mut stored, &settings, false).is_empty());
    assert!(stored.tracking(&settings).get("deliveries").is_none());
}

#[test]
fn reconcile_only_bound_verified_receipts() {
    let mut o = order();
    let mut r = Receipt {
        id: "id".into(),
        order_id: o.id.clone(),
        payment_hash: o.sale.payment_hash.clone(),
        proof: String::new(),
    };
    assert!(!o.reconcile(&r).unwrap());
    r.observe(Proof::event(&settled()).unwrap().unwrap())
        .unwrap();
    assert!(o.reconcile(&r).unwrap());
    assert!(o.sale.paid);
    assert!(!o.reconcile(&r).unwrap());
    r.order_id = "other".into();
    assert!(o.reconcile(&r).is_err());
}
