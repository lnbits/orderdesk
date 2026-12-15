use crate::{Result, lnbits::extension::host as wit};
use serde::{Serialize, de::DeserializeOwned};
use serde_json::Value;

pub fn now() -> u64 {
    wit::now().timestamp
}

pub fn get_in<T: DeserializeOwned>(table: &str, id: &str, tx_id: Option<&str>) -> Result<T> {
    let row = wit::storage_get(&wit::StorageGetRequest {
        tx_id: tx_id.map(str::to_owned),
        table: table.into(),
        id: id.into(),
    });
    serde_json::from_str(&row.data_json.ok_or("Record not found.")?)
        .map_err(|_| "Invalid stored row.")
}

pub fn set(table: &str, row: &impl Serialize) -> Result<()> {
    set_in(table, row, None)
}

pub fn set_in(table: &str, row: &impl Serialize, tx_id: Option<&str>) -> Result<()> {
    let data_json = serde_json::to_string(row).map_err(|_| "Invalid row.")?;
    if !wit::storage_set(&wit::StorageSetRequest {
        tx_id: tx_id.map(str::to_owned),
        table: table.into(),
        data_json,
    })
    .ok
    {
        return Err("Could not save record.");
    }
    Ok(())
}

pub fn remove(table: &str, id: &str) -> Result<()> {
    if !wit::storage_delete(&wit::StorageDeleteRequest {
        table: table.into(),
        id: id.into(),
    })
    .ok
    {
        return Err("Could not delete record.");
    }
    Ok(())
}

pub fn transaction<T>(op: impl FnOnce(&str) -> Result<T>) -> Result<T> {
    let tx = wit::storage_start_transaction();
    match op(&tx.tx_id) {
        Ok(value) if wit::storage_commit_transaction(&tx).ok => Ok(value),
        Ok(_) => Err("Storage commit failed."),
        Err(error) => {
            wit::storage_rollback_transaction(&tx);
            Err(error)
        }
    }
}

pub fn id() -> String {
    use crate::lnbits::extension::utils_lightning as utils;
    utils::random_secret_and_hash(utils::RandomSecretAndHashRequest { length: 24 }).secret
}
pub fn timestamp() -> String {
    chrono::DateTime::from_timestamp(now() as i64, 0)
        .unwrap_or_default()
        .to_rfc3339_opts(chrono::SecondsFormat::Micros, true)
}
pub fn single<T: DeserializeOwned>(
    table: &str,
    filters: Value,
    tx: Option<&str>,
) -> Result<Option<T>> {
    let page = wit::storage_get_paginated(&wit::StoragePaginatedRequest {
        tx_id: tx.map(str::to_owned),
        table: table.into(),
        filters_json: filters.to_string(),
        search: String::new(),
        search_fields: vec![],
        sort_by: "id".into(),
        descending: false,
        limit: 1,
        offset: 0,
    });
    if page.total > 1 {
        return Err("Duplicate records.");
    }
    let mut rows: Vec<T> =
        serde_json::from_str(&page.rows_json).map_err(|_| "Invalid stored data.")?;
    Ok(rows.pop())
}
