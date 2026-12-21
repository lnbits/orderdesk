use crate::Result;
use chrono::{DateTime, SecondsFormat, Utc};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

const MAX_MSAT: i64 = 9_007_199_254_740_991;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(default)]
pub struct Settings {
    pub npub: Option<String>,
    pub telegram: Option<String>,
    pub email: Option<String>,
    pub fiat_denomination: Option<String>,
    pub message_order_received: Option<String>,
    pub message_order_shipped: Option<String>,
    pub business_name: Option<String>,
    pub business_address: Option<String>,
    pub direct_notifications: bool,
    pub tracking_origin: String,
    pub owner_channels: Vec<String>,
    pub updated_at: String,
}
impl Default for Settings {
    fn default() -> Self {
        Self {
            npub: None,
            telegram: None,
            email: None,
            fiat_denomination: None,
            message_order_received: Some(
                "Thank you for your order please check here to see when it is shipped".into(),
            ),
            message_order_shipped: Some("Your order has been shipped!".into()),
            business_name: None,
            business_address: None,
            direct_notifications: false,
            tracking_origin: String::new(),
            owner_channels: vec![],
            updated_at: String::new(),
        }
    }
}
impl Settings {
    pub fn parse(data: Value, currencies: &[String], now: String) -> Result<Self> {
        let mut settings: Self = serde_json::from_value(data).map_err(|_| "Invalid settings.")?;
        settings.updated_at = now;
        if !settings.tracking_origin.is_empty()
            && !settings
                .tracking_origin
                .strip_prefix("https://")
                .is_some_and(|host| {
                    !host.is_empty()
                        && host.len() <= 260
                        && host.bytes().all(|b| {
                            b.is_ascii_alphanumeric()
                                || matches!(b, b'-' | b'.' | b':' | b'[' | b']')
                        })
                })
        {
            return Err("Supply an HTTPS tracking origin without a path.");
        }
        if let Some(currency) = &mut settings.fiat_denomination {
            *currency = currency.trim().to_ascii_uppercase();
            if currency.is_empty() {
                settings.fiat_denomination = None
            } else if !currencies.contains(currency) {
                return Err("Unsupported currency.");
            }
        }
        if let Some(list) = &settings.email
            && !list.is_empty()
            && (list.split(',').count() > 10 || !list.split(',').all(|e| email(e.trim())))
        {
            return Err("Invalid email list.");
        }
        if settings
            .owner_channels
            .iter()
            .any(|c| !matches!(c.as_str(), "email" | "telegram" | "nostr"))
        {
            return Err("Invalid notification channel.");
        }
        settings.owner_channels.sort();
        settings.owner_channels.dedup();
        if json!(settings).to_string().len() > 8192 {
            return Err("Settings too long.");
        }
        Ok(settings)
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Sale {
    pub source: String,
    pub tpos_id: Option<String>,
    pub tpos_name: Option<String>,
    pub payment_hash: String,
    pub checking_id: String,
    pub amount_msat: i64,
    pub fee_msat: i64,
    pub memo: Option<String>,
    #[serde(default)]
    pub paid_in_fiat: bool,
    pub currency: Option<String>,
    pub exchange_rate: Option<f64>,
    pub fiat_amount: Option<f64>,
    pub fiat_currency: Option<String>,
    pub tax_included: Option<bool>,
    pub tax_value: Option<f64>,
    #[serde(default)]
    pub items: Vec<Value>,
    pub notes: Option<serde_json::Map<String, Value>>,
    pub address: Option<String>,
    pub email: Option<String>,
    pub phone: Option<String>,
    pub npub: Option<String>,
    pub weight: Option<String>,
    #[serde(default)]
    pub paid: bool,
    #[serde(default)]
    pub shipped: bool,
    pub created_at: Option<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Order {
    pub id: String,
    #[serde(flatten)]
    pub sale: Sale,
    pub updated_at: String,
    pub received_message: Option<String>,
    pub shipped_message: Option<String>,
    pub owner_alert: String,
    #[serde(default)]
    pub deliveries: std::collections::BTreeMap<String, String>,
}
#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
pub struct Proof {
    pub checking_id: String,
    pub amount_msat: i64,
    pub source: String,
    pub tpos_id: Option<String>,
    pub wallet: String,
}
#[derive(Debug, Serialize, Deserialize)]
pub struct Receipt {
    pub id: String,
    pub payment_hash: String,
    pub order_id: String,
    pub proof: String,
}
impl Proof {
    // Core dispatches only wallet-owner events covered by a watch grant.
    pub fn event(event: &Value) -> Result<Option<Self>> {
        let Some(source @ ("tpos" | "webshop")) = event["extra"]["tag"].as_str() else {
            return Ok(None);
        };
        let amount = event["amount"].as_i64().unwrap_or(0);
        if event["pending"] != false
            || event["status"] != "success"
            || !(1..=MAX_MSAT).contains(&amount)
            || !is_hash(key(event, "paymentHash")?)
            || event["extension"]
                .as_str()
                .is_some_and(|s| !s.is_empty() && s != source)
        {
            return Err("Invalid invoice event.");
        }
        Ok(Some(Self {
            checking_id: key(event, "checkingId")?.into(),
            amount_msat: amount,
            source: source.into(),
            tpos_id: if source == "tpos" {
                Some(key(&event["extra"], "tpos_id")?.into())
            } else {
                None
            },
            wallet: key(event, "walletId")?.into(),
        }))
    }
}
impl Receipt {
    pub fn verify(&self, sale: &Sale) -> Result<bool> {
        if self.payment_hash != sale.payment_hash {
            return Err("Payment reference mismatch.");
        }
        if self.proof.is_empty() {
            return Ok(false);
        }
        let proof: Proof = serde_json::from_str(&self.proof).map_err(|_| "Invalid evidence.")?;
        if proof.checking_id != sale.checking_id
            || proof.amount_msat != sale.amount_msat
            || proof.source != sale.source
            || proof.tpos_id != sale.tpos_id
            || proof.wallet.is_empty()
        {
            return Err("Invoice does not match order.");
        }
        Ok(true)
    }
    pub fn observe(&mut self, proof: Proof) -> Result<bool> {
        let data = json!(proof).to_string();
        if !self.proof.is_empty() {
            return if self.proof == data {
                Ok(false)
            } else {
                Err("Conflicting settlement.")
            };
        }
        self.proof = data;
        Ok(true)
    }
}
impl Sale {
    pub fn parse(data: Value) -> Result<Self> {
        Self::parse_source(data, false)
    }
    pub fn from_pos(data: Value) -> Result<Self> {
        Self::parse_source(data, true)
    }
    fn parse_source(data: Value, pos: bool) -> Result<Self> {
        if data.to_string().len() > 32768 {
            return Err("Order too large.");
        }
        let mut sale: Self = serde_json::from_value(data).map_err(|_| "Invalid order.")?;
        let external_checkout = sale.source == "tpos"
            && sale.payment_hash == sale.checking_id
            && sale.payment_hash.len() == 32
            && sale
                .payment_hash
                .bytes()
                .all(|b| b.is_ascii_hexdigit() && !b.is_ascii_uppercase());
        let pos_chain = pos
            && sale.payment_hash == sale.checking_id
            && crate::settlement::checkout_id(&sale.payment_hash);
        if !external_checkout && !pos_chain && !is_hash(&sale.payment_hash)
            || sale.checking_id.trim().is_empty()
            || sale.checking_id.len() > 256
            || (if pos {
                sale.source != "pos"
            } else {
                !matches!(sale.source.as_str(), "webshop" | "tpos")
            })
            || (sale.source == "tpos" && sale.tpos_id.as_deref().is_none_or(str::is_empty))
            || (sale.source == "webshop" && sale.tpos_id.is_some())
        {
            return Err("Invalid source or invoice reference.");
        }
        if !(1..=MAX_MSAT).contains(&sale.amount_msat)
            || sale.fee_msat.unsigned_abs() > MAX_MSAT as u64
            || sale.fiat_amount.is_some_and(|a| !(0.0..=1e13).contains(&a))
            || sale.fiat_currency.is_some() != sale.fiat_amount.is_some()
            || sale
                .fiat_currency
                .as_ref()
                .is_some_and(|s| s.len() != 3 || !s.bytes().all(|b| b.is_ascii_alphabetic()))
            || sale.exchange_rate.is_some_and(|rate| rate <= 0.0)
        {
            return Err("Invalid amount or unit.");
        }
        if sale.email.as_ref().is_some_and(|e| !email(e)) {
            return Err("Invalid email.");
        }
        if let Some(date) = sale.created_at.as_mut() {
            *date = normalize_date(date)?;
        }
        if sale.items.len() > 100 {
            return Err("Too many items.");
        }
        let mut grams = 0_u64;
        for item in &mut sale.items {
            if !item.is_object() {
                return Err("Invalid item.");
            }
            let qty = number(&item["quantity"], 1)?;
            let weight = number(&item["weight_grams"], 0)?;
            if qty == 0 || qty > 1_000_000 || weight > 1_000_000 {
                return Err("Invalid quantity or weight.");
            }
            grams += qty * weight;
            item["quantity"] = json!(qty);
        }
        if sale.weight.as_deref().is_none_or(str::is_empty) && grams > 0 {
            sale.weight = Some(format!("{grams} g"));
        }
        Ok(sale)
    }
    pub fn same_payment(&self, other: &Self) -> bool {
        self.source == other.source
            && self.tpos_id == other.tpos_id
            && self.payment_hash == other.payment_hash
            && self.checking_id == other.checking_id
            && self.amount_msat == other.amount_msat
            && self.fee_msat == other.fee_msat
    }
    pub fn apply_rate(&mut self, amount: f64, currency: &str) -> Result<()> {
        if !(0.0..=1e13).contains(&amount) {
            return Err("Invalid conversion.");
        }
        self.fiat_amount = Some(
            format!("{amount:.2}")
                .parse()
                .map_err(|_| "Invalid conversion.")?,
        );
        self.fiat_currency = Some(currency.into());
        Ok(())
    }
}
impl Order {
    pub fn new(
        id: String,
        mut sale: Sale,
        settings: &Settings,
        verified: bool,
        now: String,
    ) -> Self {
        sale.created_at.get_or_insert(now.clone());
        // A caller can report a sale before the matching invoice event arrives.
        sale.paid = verified;
        let received_message = notice(
            &sale,
            &id,
            &settings.tracking_origin,
            &settings.message_order_received,
        );
        let owner_alert = if settings.owner_channels.is_empty() {
            "off"
        } else {
            "reserved"
        }
        .into();
        Self {
            id,
            sale,
            updated_at: now,
            received_message,
            shipped_message: None,
            owner_alert,
            deliveries: Default::default(),
        }
    }
    pub fn reconcile(&mut self, receipt: &Receipt) -> Result<bool> {
        if receipt.order_id != self.id {
            return Err("Receipt belongs to another order.");
        }
        let verified = receipt.verify(&self.sale)?;
        if self.sale.paid && !verified {
            return Err("Missing settlement evidence.");
        }
        let changed = self.sale.paid != verified;
        self.sale.paid = verified;
        Ok(changed)
    }
    pub fn ship(&mut self, value: bool, settings: &Settings, now: String) {
        if value != self.sale.shipped {
            self.sale.shipped = value;
            self.updated_at = now;
            if value {
                self.shipped_message = notice(
                    &self.sale,
                    &self.id,
                    &settings.tracking_origin,
                    &settings.message_order_shipped,
                )
            }
        }
    }
    pub fn row(&self) -> Value {
        let s = &self.sale;
        json!({"id":self.id,"source":s.source,"tpos_id":s.tpos_id.as_deref().unwrap_or_default(),
        "tpos_name":s.tpos_name.as_deref().unwrap_or_default(),"payment_hash":s.payment_hash,"checking_id":s.checking_id,
        "amount_msat":s.amount_msat,"address":s.address.as_deref().unwrap_or_default(),"phone":s.phone.as_deref().unwrap_or_default(),
        "email":s.email.as_deref().unwrap_or_default(),"paid":s.paid,"shipped":s.shipped,
        "created_at":s.created_at,"updated_at":self.updated_at,"data":json!(self).to_string()})
    }
    pub fn read(row: &Value) -> Result<Self> {
        serde_json::from_str(row["data"].as_str().unwrap_or_default())
            .map_err(|_| "Invalid stored order.")
    }
    pub fn owner(&self) -> Value {
        let mut data = self.summary();
        let s = &self.sale;
        data["items"] = items(&s.items, true);
        let mut raw = json!(self);
        for name in [
            "email",
            "address",
            "phone",
            "npub",
            "tpos_id",
            "currency",
            "tax_value",
            "tax_included",
            "exchange_rate",
            "fee_msat",
            "memo",
            "received_message",
            "shipped_message",
            "owner_alert",
            "deliveries",
        ] {
            data[name] = raw[name].take();
        }
        data
    }
    pub fn tracking(&self, settings: &Settings) -> Value {
        let mut data = self.summary();
        data["items"] = items(&self.sale.items, false);
        data["business_name"] = json!(settings.business_name);
        data["business_address"] = json!(settings.business_address);
        data
    }
    pub fn summary(&self) -> Value {
        let s = &self.sale;
        json!({"id":self.id,"source":s.source,"tpos_name":s.tpos_name,"amount_msat":s.amount_msat,
        "paid_in_fiat":s.paid_in_fiat,"fiat_amount":s.fiat_amount,"fiat_currency":s.fiat_currency,
        "weight":s.weight,"paid":s.paid,"shipped":s.shipped,"created_at":s.created_at,"updated_at":self.updated_at})
    }
}
pub fn key<'a>(v: &'a Value, name: &str) -> Result<&'a str> {
    v[name]
        .as_str()
        .filter(|s| !s.trim().is_empty() && s.len() <= 256)
        .ok_or("Missing parameter.")
}
pub fn normalize_date(date: &str) -> Result<String> {
    DateTime::parse_from_rfc3339(date)
        .or_else(|_| DateTime::parse_from_rfc3339(&format!("{date}Z")))
        .map(|d| {
            d.with_timezone(&Utc)
                .to_rfc3339_opts(SecondsFormat::Micros, true)
        })
        .map_err(|_| "Invalid timestamp.")
}
fn number(value: &Value, default: u64) -> Result<u64> {
    if value.is_null() {
        return Ok(default);
    }
    value
        .as_u64()
        .or_else(|| value.as_str()?.parse().ok())
        .ok_or("Invalid item quantity or weight.")
}
fn email(s: &str) -> bool {
    s.len() <= 254
        && !s.contains([',', ';', '<', '>'])
        && !s.chars().any(|c| c.is_control() || c.is_whitespace())
        && s.split_once('@').is_some_and(|(local, domain)| {
            !local.is_empty()
                && !domain.contains('@')
                && domain.contains('.')
                && !domain.starts_with('.')
                && !domain.ends_with('.')
        })
}
pub fn is_hash(s: &str) -> bool {
    s.len() == 64
        && s.bytes()
            .all(|b| b.is_ascii_hexdigit() && !b.is_ascii_uppercase())
}
fn items(items: &[Value], owner: bool) -> Value {
    Value::Array(items.iter().map(|item|{
        let mut line=json!({"name":item["title"].as_str().or_else(||item["name"].as_str()).unwrap_or("Item"),
        "quantity":item["quantity"]});
        if owner {line["note"]=json!(item["note"].as_str());line["price"]=json!(item["price"].as_f64());}
        line
    }).collect())
}
fn notice(sale: &Sale, id: &str, origin: &str, message: &Option<String>) -> Option<String> {
    if sale.email.is_none() && sale.npub.is_none() {
        return None;
    }
    Some(
        format!(
            "{} {origin}/ext/orderdesk/{id}",
            message.as_deref().unwrap_or_default()
        )
        .trim()
        .to_string(),
    )
}
