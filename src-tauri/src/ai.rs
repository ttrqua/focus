//! Локальный прокси к Ollama для NLU-разбора голосовых фраз.
//! Запросы идут из Rust, а не из webview: это снимает проблему CORS
//! (origin `tauri.localhost` не входит в OLLAMA_ORIGINS по умолчанию)
//! и не требует разрешать `connect-src http://127.0.0.1:11434` в CSP.
use std::time::Duration;

const OLLAMA_BASE: &str = "http://127.0.0.1:11434";

fn client(timeout_secs: u64) -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .timeout(Duration::from_secs(timeout_secs))
        .connect_timeout(Duration::from_secs(2))
        // Ollama слушает localhost — системный прокси здесь только помешает.
        .no_proxy()
        .build()
        .map_err(|e| e.to_string())
}

fn extract_names(data: &serde_json::Value) -> Vec<String> {
    data.get("models")
        .and_then(|m| m.as_array())
        .map(|arr| {
            arr.iter()
                .filter_map(|m| {
                    m.get("name")
                        .or_else(|| m.get("model"))
                        .and_then(|n| n.as_str())
                        .map(String::from)
                })
                .collect()
        })
        .unwrap_or_default()
}

/// Список установленных моделей Ollama. Ошибка означает «Ollama недоступна».
#[tauri::command]
pub async fn ollama_models() -> Result<Vec<String>, String> {
    let res = client(4)
        .map_err(|e| e.to_string())?
        .get(format!("{OLLAMA_BASE}/api/tags"))
        .send()
        .await
        .map_err(|e| e.to_string())?;
    if !res.status().is_success() {
        return Err(format!("Ollama ответила: {}", res.status()));
    }
    let text = res.text().await.map_err(|e| e.to_string())?;
    let data: serde_json::Value = serde_json::from_str(&text).map_err(|e| e.to_string())?;
    Ok(extract_names(&data))
}

/// POST /api/chat. `payload` — готовое JSON-тело запроса, команда возвращает
/// содержимое `message.content` (ожидается JSON-строка от модели).
#[tauri::command]
pub async fn ollama_chat(payload: String) -> Result<String, String> {
    let body: serde_json::Value = serde_json::from_str(&payload).map_err(|e| e.to_string())?;
    let res = client(45)
        .map_err(|e| e.to_string())?
        .post(format!("{OLLAMA_BASE}/api/chat"))
        .header(reqwest::header::CONTENT_TYPE, "application/json")
        .body(body.to_string())
        .send()
        .await
        .map_err(|e| e.to_string())?;
    if !res.status().is_success() {
        return Err(format!("Ollama ответила: {}", res.status()));
    }
    let text = res.text().await.map_err(|e| e.to_string())?;
    let data: serde_json::Value = serde_json::from_str(&text).map_err(|e| e.to_string())?;
    Ok(data
        .pointer("/message/content")
        .and_then(|v| v.as_str())
        .unwrap_or("")
        .to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn names_from_tags() {
        let data = serde_json::json!({
            "models": [
                { "name": "qwen2.5:3b" },
                { "model": "qwen2.5:1.5b" },
                { "name": 42 }
            ]
        });
        assert_eq!(extract_names(&data), vec!["qwen2.5:3b", "qwen2.5:1.5b"]);
        assert!(extract_names(&serde_json::json!({})).is_empty());
    }
}
