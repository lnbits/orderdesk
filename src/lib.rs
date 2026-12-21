mod alerts;
mod api;
mod host;
mod model;
mod settlement;

use serde_json::{Value, json};
wit_bindgen::generate!({ path: "wasm/orderdesk.wit", world: "orderdesk", generate_all });
struct Extension;
type Result<T = Value> = std::result::Result<T, &'static str>;

fn run(input: String, name: &str, handler: fn(Value) -> Result) -> String {
    let output = serde_json::from_str(&input)
        .map_err(|_| "Invalid JSON.")
        .and_then(handler);
    if matches!(name, "record_payment") {
        return match output {
            Ok(data) => json!({"ok":true,"data":data}),
            Err(error) => json!({"ok":false,"error":error}),
        }
        .to_string();
    }
    let (status, body) = match output {
        Ok(data) => (
            if matches!(name, "create_order" | "update_order") {
                201
            } else {
                200
            },
            data,
        ),
        Err(reason) => (
            if reason == "Record not found." {
                404
            } else {
                400
            },
            json!({"detail":reason}),
        ),
    };
    json!({"status":status,"body":body,"headers":{"cache-control":"private, no-store"}}).to_string()
}

macro_rules! routes{
    ($($name:ident),*)=>{impl Guest for Extension{
        $(fn $name(input:String)->String{ run(input,stringify!($name),api::$name) })*
    }};
}
routes!(
    currencies,
    wallets,
    settings,
    save_settings,
    list_orders,
    create_order,
    import_pos,
    recover,
    read_order,
    update_order,
    delete_order,
    shipping,
    tracking,
    paid,
    record_payment
);
export!(Extension);
#[cfg(test)]
mod tests;
