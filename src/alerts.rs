use crate::{
    lnbits::extension::messaging,
    model::{Order, Settings},
};

pub struct Alert {
    key: String,
    destination: Destination,
    message: String,
}
enum Destination {
    Email(Vec<String>),
    Nostr(String),
    Telegram(String),
}

impl Alert {
    pub fn send(self) -> (String, String) {
        let message = self.message;
        let result = match self.destination {
            Destination::Email(to) => messaging::send_email(&messaging::Email {
                to,
                subject: "Order update".into(),
                message,
            }),
            Destination::Nostr(npub) => {
                messaging::send_nostr_dm(&messaging::NostrDm { npub, message })
            }
            Destination::Telegram(chat_id) => {
                messaging::send_telegram_message(&messaging::TelegramMessage { chat_id, message })
            }
        };
        let status = if result.success {
            "sent"
        } else if result.error.as_deref() == Some("timeout") {
            "unknown"
        } else {
            "failed"
        };
        (self.key, status.into())
    }
}

pub fn merchant_message(o: &Order, origin: &str) -> String {
    format!(
        "New {} order • {} sats • {origin}/ext/orderdesk/{}",
        o.sale.source,
        o.sale.amount_msat / 1000,
        o.id
    )
}

// Persist reservations with the order. Replayed requests and shipping toggles
// must never send an ambiguous or completed delivery a second time.
pub fn reserve(o: &mut Order, settings: &Settings, created: bool) -> Vec<Alert> {
    let mut alerts = Vec::new();
    if !settings.direct_notifications {
        return alerts;
    }
    let merchant = merchant_message(o, &settings.tracking_origin);
    let mut plan = |kind: &str,
                    email: &Option<String>,
                    npub: &Option<String>,
                    telegram: Option<&str>,
                    message: &str| {
        let mut add = |channel: &str, destination: Destination, valid: bool| {
            let key = format!("{kind}.{channel}");
            if o.deliveries.contains_key(&key) {
                return;
            }
            if !valid || message.chars().count() > 4096 {
                o.deliveries.insert(key, "invalid".into());
                return;
            }
            o.deliveries.insert(key.clone(), "reserved".into());
            alerts.push(Alert {
                key,
                destination,
                message: message.into(),
            });
        };
        if let Some(list) = email.as_deref().filter(|s| !s.trim().is_empty()) {
            let mut to: Vec<_> = list.split(',').map(|e| e.trim().to_owned()).collect();
            to.sort();
            to.dedup();
            add("email", Destination::Email(to), true);
        }
        if let Some(key) = npub.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
            add(
                "nostr",
                Destination::Nostr(key.into()),
                key.starts_with("npub1") && key.len() == 63,
            );
        }
        if let Some(chat) = telegram.map(str::trim).filter(|s| !s.is_empty()) {
            let valid = if let Some(name) = chat.strip_prefix('@') {
                (5..=32).contains(&name.len())
                    && name.as_bytes()[0].is_ascii_alphabetic()
                    && name.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'_')
            } else {
                let digits = chat.strip_prefix('-').unwrap_or(chat);
                (1..=19).contains(&digits.len())
                    && !digits.starts_with('0')
                    && digits.bytes().all(|c| c.is_ascii_digit())
            };
            add("telegram", Destination::Telegram(chat.into()), valid);
        }
    };
    if created {
        plan(
            "merchant",
            &settings.email,
            &settings.npub,
            settings.telegram.as_deref(),
            &merchant,
        );
        if let Some(message) = &o.received_message {
            plan("received", &o.sale.email, &o.sale.npub, None, message);
        }
    } else if let Some(message) = &o.shipped_message {
        plan("shipped", &o.sale.email, &o.sale.npub, None, message);
    }
    alerts
}
