use crate::skills::SkillMeta;
use serde::{Deserialize, Serialize};
use std::env;
use std::fs;
use std::path::Path;
use std::time::Duration;

const DEFAULT_MODEL: &str = "gpt-4o-mini";
const MAX_HISTORY_MESSAGES: usize = 10;

#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct ChatMessage {
    pub role: String,
    pub content: String,
}

#[derive(Debug, Deserialize)]
pub struct ChatRequest {
    pub message: String,
    #[serde(default = "default_lang")]
    pub lang: String,
    pub skill_id: Option<String>,
    #[serde(default)]
    pub history: Vec<ChatMessage>,
}

fn default_lang() -> String {
    "ar".to_string()
}

#[derive(Debug, Serialize)]
pub struct ChatResponse {
    pub mode: &'static str,
    pub matched_skill_id: Option<String>,
    pub matched_skill_title: Option<String>,
    pub reply: String,
    pub quick_actions: Vec<String>,
    pub safety_note: String,
}

#[derive(Debug, Clone)]
pub struct LlmConfig {
    pub api_url: String,
    pub api_key: String,
    pub model: String,
}

fn is_local_url(url: &str) -> bool {
    let lower = url.to_lowercase();
    lower.starts_with("http://localhost")
        || lower.starts_with("http://127.0.0.1")
        || lower.starts_with("http://[::1]")
}

pub fn normalize_chat_url(raw: &str) -> String {
    let trimmed = raw.trim().trim_end_matches('/');
    if trimmed.ends_with("/chat/completions") {
        trimmed.to_string()
    } else if trimmed.ends_with("/v1")
        || trimmed.ends_with("/v1beta/openai")
        || trimmed.ends_with("/openai")
        || trimmed.ends_with("/openai/v1")
    {
        format!("{trimmed}/chat/completions")
    } else {
        trimmed.to_string()
    }
}

impl LlmConfig {
    pub fn from_env() -> Option<Self> {
        let raw_url = env::var("LLM_API_URL").ok()?;
        let api_url = normalize_chat_url(&raw_url);
        if api_url.is_empty() {
            return None;
        }
        let api_key = env::var("LLM_API_KEY")
            .unwrap_or_default()
            .trim()
            .to_string();
        if api_key.is_empty() && !is_local_url(&api_url) {
            return None;
        }
        let model = env::var("LLM_MODEL")
            .ok()
            .map(|v| v.trim().to_string())
            .filter(|v| !v.is_empty())
            .unwrap_or_else(|| DEFAULT_MODEL.to_string());

        Some(Self {
            api_url,
            api_key,
            model,
        })
    }
}

pub fn llm_configured() -> bool {
    LlmConfig::from_env().is_some()
}

pub fn llm_model() -> Option<String> {
    LlmConfig::from_env().map(|c| c.model)
}

pub fn build_http_client() -> reqwest::Client {
    reqwest::Client::builder()
        .timeout(Duration::from_secs(60))
        .build()
        .unwrap_or_else(|_| reqwest::Client::new())
}

fn score_skill(skill: &SkillMeta, query: &str) -> usize {
    let q = query.to_lowercase();
    let mut score = 0;
    for kw in &skill.keywords {
        if q.contains(&kw.to_lowercase()) {
            score += if kw.chars().count() >= 4 { 3 } else { 2 };
        }
    }
    if q.contains(&skill.id.to_lowercase()) {
        score += 5;
    }
    score
}

fn select_skill<'a>(req: &ChatRequest, skills: &'a [SkillMeta]) -> Option<&'a SkillMeta> {
    if let Some(ref sid) = req.skill_id {
        if !sid.trim().is_empty() {
            return skills.iter().find(|s| &s.id == sid);
        }
    }
    skills
        .iter()
        .map(|s| (score_skill(s, &req.message), s))
        .filter(|(sc, _)| *sc > 0)
        .max_by_key(|(sc, _)| *sc)
        .map(|(_, s)| s)
}

fn strip_frontmatter(markdown: &str) -> &str {
    let mut lines = markdown.split_inclusive('\n');
    let Some(first) = lines.next() else {
        return markdown;
    };
    if first.trim() != "---" {
        return markdown;
    }
    let mut offset = first.len();
    for line in lines {
        offset += line.len();
        if line.trim() == "---" {
            return markdown[offset..].trim_start();
        }
    }
    markdown
}

fn load_markdown_helper(root_dir: &Path, skill: &SkillMeta) -> Option<String> {
    let rel = skill.helper_label.as_deref()?;
    if !rel.ends_with(".md") || rel.contains("..") || rel.starts_with('/') {
        return None;
    }
    let path = root_dir
        .join(".agents")
        .join("skills")
        .join(&skill.id)
        .join(rel);
    fs::read_to_string(path).ok()
}

pub fn build_system_prompt(
    skill: Option<&SkillMeta>,
    helper_content: Option<&str>,
    all_skills: &[SkillMeta],
    is_fr: bool,
) -> String {
    let lang_rule = if is_fr {
        "Réponds en **français** (sauf si l'utilisateur écrit explicitement en arabe)."
    } else {
        "أجب بـ **العربية** (إلا إذا كتب المستخدم صراحةً بالفرنسية)."
    };

    let mut prompt = format!(
        "You are **INST SOLUTION**, a bilingual (Arabic / French) Industrial AI Assistant \
         specializing in Instrumentation & Automation (free for everyone, prioritized for \
         Sonatrach workflows).\n\
         {lang_rule}\n\n\
         Core rules:\n\
         - Never invent tag numbers, measurement readings, dates, SAP OT/Avis numbers, or OEM specs not given by the user. Use clear placeholders like `[À compléter / يُستكمل]` when data is missing.\n\
         - Always highlight critical HSE prerequisites (PTW, LOTO, ATEX zone compliance, control room approval before any ESD/SIS bypass) when relevant.\n\
         - Keep technical terms, units (bar, °C, mA, m³/h), ISA-5.1 tags, and SAP T-codes accurate.\n"
    );

    if let Some(s) = skill {
        let body = strip_frontmatter(&s.content);
        prompt.push_str(&format!(
            "\n--- ACTIVE SKILL: {} ({}) ---\n{}\n",
            s.id,
            if is_fr { &s.title_fr } else { &s.title_ar },
            body
        ));
        if let Some(helper) = helper_content {
            prompt.push_str(&format!(
                "\n--- SKILL REFERENCE TEMPLATE ({}) ---\n{}\n",
                s.helper_label.as_deref().unwrap_or("template.md"),
                helper
            ));
        }
    } else if !all_skills.is_empty() {
        prompt.push_str("\nAvailable workspace skills:\n");
        for s in all_skills {
            prompt.push_str(&format!(
                "- `{}` ({} / {}): {}\n",
                s.id, s.title_ar, s.title_fr, s.description
            ));
        }
    }

    prompt
}

fn extract_api_error(body: &serde_json::Value) -> Option<String> {
    if let Some(msg) = body
        .get("error")
        .and_then(|e| e.get("message"))
        .and_then(|m| m.as_str())
    {
        return Some(msg.to_string());
    }
    if let Some(arr) = body.as_array() {
        for item in arr {
            if let Some(msg) = item
                .get("error")
                .and_then(|e| e.get("message"))
                .and_then(|m| m.as_str())
            {
                return Some(msg.to_string());
            }
        }
    }
    None
}

pub fn extract_llm_reply(body: &serde_json::Value) -> Result<String, String> {
    if let Some(err_msg) = extract_api_error(body) {
        return Err(err_msg);
    }

    let content = body
        .get("choices")
        .and_then(|c| c.as_array())
        .and_then(|arr| arr.first())
        .and_then(|choice| choice.get("message"))
        .and_then(|msg| msg.get("content"))
        .ok_or_else(|| "Missing choices[0].message.content in LLM response".to_string())?;

    if let Some(text) = content.as_str() {
        let trimmed = text.trim();
        if trimmed.is_empty() {
            return Err("LLM returned an empty response".to_string());
        }
        return Ok(trimmed.to_string());
    }

    if let Some(parts) = content.as_array() {
        let combined = parts
            .iter()
            .filter_map(|p| p.get("text").and_then(|t| t.as_str()))
            .collect::<Vec<_>>()
            .join("\n");
        let trimmed = combined.trim();
        if !trimmed.is_empty() {
            return Ok(trimmed.to_string());
        }
    }

    Err("Unsupported message.content format in LLM response".to_string())
}

pub async fn call_llm_api(
    client: &reqwest::Client,
    config: &LlmConfig,
    req: &ChatRequest,
    skill: Option<&SkillMeta>,
    helper_content: Option<&str>,
    all_skills: &[SkillMeta],
) -> Result<String, String> {
    let is_fr = req.lang == "fr";
    let system_prompt = build_system_prompt(skill, helper_content, all_skills, is_fr);

    let mut messages = Vec::with_capacity(MAX_HISTORY_MESSAGES + 2);
    messages.push(ChatMessage {
        role: "system".to_string(),
        content: system_prompt,
    });

    let valid_history: Vec<&ChatMessage> = req
        .history
        .iter()
        .filter(|m| {
            (m.role == "user" || m.role == "assistant") && !m.content.trim().is_empty()
        })
        .collect();
    let skip = valid_history.len().saturating_sub(MAX_HISTORY_MESSAGES);
    for m in valid_history.into_iter().skip(skip) {
        messages.push(ChatMessage {
            role: m.role.clone(),
            content: m.content.trim().to_string(),
        });
    }

    messages.push(ChatMessage {
        role: "user".to_string(),
        content: req.message.trim().to_string(),
    });

    let payload = serde_json::json!({
        "model": config.model,
        "messages": messages,
        "temperature": 0.2
    });

    let mut http_req = client
        .post(&config.api_url)
        .header("Content-Type", "application/json")
        .timeout(Duration::from_secs(25))
        .json(&payload);

    if !config.api_key.is_empty() {
        http_req = http_req.bearer_auth(&config.api_key);
    }

    let resp = http_req
        .send()
        .await
        .map_err(|e| format!("Request failed: {e}"))?;

    let status = resp.status();
    let raw = resp
        .text()
        .await
        .map_err(|e| format!("Failed reading LLM response body: {e}"))?;

    let parsed: serde_json::Value = serde_json::from_str(&raw).map_err(|e| {
        if !status.is_success() {
            format!("HTTP {} from LLM API", status.as_u16())
        } else {
            format!("Invalid JSON from LLM API: {e}")
        }
    })?;

    if !status.is_success() {
        let msg = extract_api_error(&parsed).unwrap_or_else(|| "API error".to_string());
        let sanitized = if !config.api_key.is_empty() {
            msg.replace(&config.api_key, "[REDACTED]")
        } else {
            msg
        };
        return Err(format!("HTTP {}: {}", status.as_u16(), sanitized));
    }

    extract_llm_reply(&parsed)
}

fn quick_actions_for(skill_id: &str, is_fr: bool) -> Vec<String> {
    match skill_id {
        "industrial-calculations" => vec![
            if is_fr { "Ouvrir les calculs" } else { "فتح حاسبة القياسات" }.into(),
        ],
        "calibration-procedures" => vec![
            if is_fr { "Ouvrir fiche d'étalonnage" } else { "فتح بطاقة المعايرة" }.into(),
        ],
        "technical-reports-generator" => vec![
            if is_fr { "Ouvrir générateur de rapports" } else { "فتح مولّد التقارير" }.into(),
        ],
        "3d-equipment-visualization" | "linkworks-3d-modeling" => vec![
            if is_fr { "Ouvrir la vue 3D" } else { "فتح العارض 3D" }.into(),
        ],
        _ => vec![
            if is_fr { "Lire le runbook complet" } else { "عرض الدليل الكامل" }.into(),
        ],
    }
}

fn safety_note_for(is_fr: bool) -> String {
    if is_fr {
        "Sécurité : Vérifiez toujours le PTW, l'isolation LOTO, la conformité ATEX et l'approbation salle de contrôle avant tout bypass ESD/SIS."
            .to_string()
    } else {
        "تنبيه السلامة: تحقق دائماً من تصريح العمل (PTW)، العزل (LOTO)، ملاءمة ATEX، وموافقة غرفة التحكم قبل أي Bypass على أنظمة ESD/SIS."
            .to_string()
    }
}

fn extract_headings(markdown: &str, max_items: usize) -> Vec<String> {
    let mut out = Vec::new();
    for line in markdown.lines() {
        let t = line.trim();
        if let Some(h) = t.strip_prefix("## ") {
            out.push(h.trim().to_string());
        } else if let Some(h) = t.strip_prefix("### ") {
            out.push(h.trim().to_string());
        }
        if out.len() >= max_items {
            break;
        }
    }
    out
}

pub fn handle_local_chat(req: &ChatRequest, skills: &[SkillMeta]) -> ChatResponse {
    let is_fr = req.lang == "fr";
    let matched = select_skill(req, skills);
    let safety_note = safety_note_for(is_fr);

    if let Some(skill) = matched {
        let sections = extract_headings(&skill.content, 5);
        let bullets = sections
            .iter()
            .map(|h| format!("• {}", h))
            .collect::<Vec<_>>()
            .join("\n");
        let title = if is_fr {
            skill.title_fr.clone()
        } else {
            skill.title_ar.clone()
        };
        let reply = if is_fr {
            format!(
                "Compétence identifiée : **{title}** (`{id}`).\n\n\
                 Ce module fonctionne en mode **Routeur Local** (aucune clé LLM externe configurée). \
                 Voici les sections clés du runbook prêt à l'emploi :\n{bullets}\n\n\
                 Pour activer les réponses génératives complètes, définissez `LLM_API_URL`, `LLM_API_KEY` et `LLM_MODEL`.",
                id = skill.id
            )
        } else {
            format!(
                "تم تحديد المهارة الأنسب: **{title}** (`{id}`).\n\n\
                 يعمل المساعد حالياً في وضع **الموجّه المحلي** (بدون ربط بمفتاح API خارجي). \
                 أهم محاور دليل العمل الخاص بهذه المهارة:\n{bullets}\n\n\
                 لتفعيل الردود التوليدية الكاملة بالذكاء الاصطناعي، اضبط متغيرات البيئة: `LLM_API_URL` و`LLM_API_KEY` و`LLM_MODEL`.",
                id = skill.id
            )
        };

        ChatResponse {
            mode: "local_router",
            matched_skill_id: Some(skill.id.clone()),
            matched_skill_title: Some(title),
            reply,
            quick_actions: quick_actions_for(&skill.id, is_fr),
            safety_note,
        }
    } else {
        let reply = if is_fr {
            "Aucune compétence spécifique détectée pour ce message. Essayez des mots-clés comme : \
             `étalonnage PT-1042`, `4-20 mA`, `panne capteur`, `SAP IW21`, `P&ID`, `PLC PID`, `rapport`, ou `3D LinkWorks`."
                .to_string()
        } else {
            "لم يتم تحديد مهارة مطابقة مباشرةً. جرّب كلمات مفتاحية مثل: \
             `معايرة PT-1042`، `4-20 mA`، `عطل مرسل`، `SAP IW21`، `تحليل P&ID`، `PLC PID`، `تقرير تدخل`، أو `3D LinkWorks`."
                .to_string()
        };
        ChatResponse {
            mode: "local_router",
            matched_skill_id: None,
            matched_skill_title: None,
            reply,
            quick_actions: Vec::new(),
            safety_note,
        }
    }
}

fn is_retryable_llm_error(err: &str) -> bool {
    let lower = err.to_lowercase();
    err.starts_with("HTTP 503")
        || err.starts_with("HTTP 429")
        || err.starts_with("HTTP 502")
        || err.starts_with("HTTP 504")
        || err.starts_with("HTTP 500")
        || err.starts_with("HTTP 404")
        || lower.contains("timed out")
        || lower.contains("timeout")
}

fn fallback_model_for(config: &LlmConfig) -> Option<String> {
    if let Ok(explicit) = env::var("LLM_FALLBACK_MODEL") {
        let trimmed = explicit.trim();
        if !trimmed.is_empty() && trimmed != config.model {
            return Some(trimmed.to_string());
        }
    }
    if config.api_url.contains("generativelanguage.googleapis.com") {
        if config.model != "gemini-3.5-flash-lite" {
            return Some("gemini-3.5-flash-lite".to_string());
        }
        return Some("gemini-3.6-flash".to_string());
    }
    None
}

pub async fn handle_chat(
    client: &reqwest::Client,
    root_dir: &Path,
    req: &ChatRequest,
    skills: &[SkillMeta],
) -> ChatResponse {
    let Some(config) = LlmConfig::from_env() else {
        return handle_local_chat(req, skills);
    };

    let is_fr = req.lang == "fr";
    let matched = select_skill(req, skills);
    let helper_content = matched.and_then(|s| load_markdown_helper(root_dir, s));

    let mut result = call_llm_api(client, &config, req, matched, helper_content.as_deref(), skills).await;
    if let Err(ref primary_err) = result {
        if is_retryable_llm_error(primary_err) {
            if let Some(fb_model) = fallback_model_for(&config) {
                eprintln!(
                    "Primary LLM model '{}' failed ({primary_err}); retrying with fallback '{}'",
                    config.model, fb_model
                );
                let fb_config = LlmConfig {
                    api_url: config.api_url.clone(),
                    api_key: config.api_key.clone(),
                    model: fb_model,
                };
                result = call_llm_api(
                    client,
                    &fb_config,
                    req,
                    matched,
                    helper_content.as_deref(),
                    skills,
                )
                .await;
            }
        }
    }

    match result {
        Ok(reply) => {
            let (matched_skill_id, matched_skill_title, quick_actions) = match matched {
                Some(skill) => (
                    Some(skill.id.clone()),
                    Some(if is_fr {
                        skill.title_fr.clone()
                    } else {
                        skill.title_ar.clone()
                    }),
                    quick_actions_for(&skill.id, is_fr),
                ),
                None => (None, None, Vec::new()),
            };
            ChatResponse {
                mode: "llm",
                matched_skill_id,
                matched_skill_title,
                reply,
                quick_actions,
                safety_note: safety_note_for(is_fr),
            }
        }
        Err(err) => {
            eprintln!("LLM API call failed (falling back to local router): {err}");
            let mut fallback = handle_local_chat(req, skills);
            fallback.mode = "llm_error_fallback";
            let notice = if is_fr {
                format!(
                    "⚠️ Échec temporaire de l'API LLM ({err}). Basculement vers le routeur local :\n\n"
                )
            } else {
                format!(
                    "⚠️ تعذّر الاتصال بواجهة LLM API حالياً ({err}). تم الرجوع تلقائياً إلى الموجّه المحلي:\n\n"
                )
            };
            fallback.reply = format!("{notice}{}", fallback.reply);
            fallback
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::{
        extract::Json,
        http::HeaderMap,
        routing::post,
        Router,
    };
    use std::sync::{Arc, Mutex};

    fn sample_skill() -> SkillMeta {
        SkillMeta {
            id: "calibration-procedures".into(),
            order: 1,
            title_ar: "إجراءات المعايرة".into(),
            title_fr: "Procédures d'étalonnage".into(),
            category: "field".into(),
            description: "Calibration guidance".into(),
            content: "---\nname: calibration-procedures\ndescription: Calibration\n---\n# Calibration\n## Safety Prerequisites\nCheck PTW and LOTO.".into(),
            has_helper: false,
            helper_label: None,
            keywords: vec!["calibration".into(), "معايرة".into(), "étalonnage".into()],
        }
    }

    #[test]
    fn test_normalize_chat_url() {
        assert_eq!(
            normalize_chat_url("https://api.openai.com/v1"),
            "https://api.openai.com/v1/chat/completions"
        );
        assert_eq!(
            normalize_chat_url("https://api.openai.com/v1/"),
            "https://api.openai.com/v1/chat/completions"
        );
        assert_eq!(
            normalize_chat_url("https://generativelanguage.googleapis.com/v1beta/openai"),
            "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
        );
        assert_eq!(
            normalize_chat_url("https://api.groq.com/openai/v1/chat/completions"),
            "https://api.groq.com/openai/v1/chat/completions"
        );
        assert_eq!(
            normalize_chat_url("http://localhost:11434/v1/"),
            "http://localhost:11434/v1/chat/completions"
        );
    }

    #[test]
    fn test_strip_frontmatter_and_system_prompt() {
        let skill = sample_skill();
        let prompt = build_system_prompt(Some(&skill), None, &[skill.clone()], false);
        assert!(prompt.contains("ACTIVE SKILL: calibration-procedures"));
        assert!(prompt.contains("Check PTW and LOTO."));
        assert!(!prompt.contains("name: calibration-procedures"));

        let general = build_system_prompt(None, None, &[skill], true);
        assert!(general.contains("`calibration-procedures`"));
        assert!(general.contains("Réponds en **français**"));
    }

    #[test]
    fn test_extract_llm_reply_variants() {
        let ok = serde_json::json!({
            "choices": [{ "message": { "content": "  OK response  " } }]
        });
        assert_eq!(extract_llm_reply(&ok).unwrap(), "OK response");

        let parts = serde_json::json!({
            "choices": [{
                "message": {
                    "content": [
                        { "type": "text", "text": "Line 1" },
                        { "type": "text", "text": "Line 2" }
                    ]
                }
            }]
        });
        assert_eq!(extract_llm_reply(&parts).unwrap(), "Line 1\nLine 2");

        let err = serde_json::json!({ "error": { "message": "Invalid API key" } });
        assert!(extract_llm_reply(&err).unwrap_err().contains("Invalid API key"));

        let err_arr = serde_json::json!([{ "error": { "code": 404, "message": "Model not found" } }]);
        assert!(extract_llm_reply(&err_arr).unwrap_err().contains("Model not found"));

        let empty = serde_json::json!({ "choices": [{ "message": { "content": "   " } }] });
        assert!(extract_llm_reply(&empty).is_err());
    }

    #[test]
    fn test_local_router_matching() {
        let skills = vec![sample_skill()];
        let req = ChatRequest {
            message: "أريد معايرة PT-1042".into(),
            lang: "ar".into(),
            skill_id: None,
            history: vec![],
        };
        let res = handle_local_chat(&req, &skills);
        assert_eq!(res.mode, "local_router");
        assert_eq!(res.matched_skill_id.as_deref(), Some("calibration-procedures"));
    }

    #[test]
    fn test_retryable_and_fallback_model() {
        assert!(is_retryable_llm_error("HTTP 503: high demand"));
        assert!(is_retryable_llm_error("HTTP 429: quota exceeded"));
        assert!(is_retryable_llm_error("HTTP 404: model not found"));
        assert!(is_retryable_llm_error("Request failed: operation timed out"));
        assert!(!is_retryable_llm_error("HTTP 401: invalid API key"));

        let gemini_38 = LlmConfig {
            api_url: normalize_chat_url("https://generativelanguage.googleapis.com/v1beta/openai"),
            api_key: "k".into(),
            model: "gemini-3.8-flash".into(),
        };
        assert_eq!(
            fallback_model_for(&gemini_38).as_deref(),
            Some("gemini-3.5-flash-lite")
        );

        let gemini_lite = LlmConfig {
            model: "gemini-3.5-flash-lite".into(),
            ..gemini_38
        };
        assert_eq!(
            fallback_model_for(&gemini_lite).as_deref(),
            Some("gemini-3.6-flash")
        );
    }

    #[tokio::test]
    async fn test_call_llm_api_with_mock_server() {
        let captured = Arc::new(Mutex::new((None::<String>, None::<serde_json::Value>)));
        let cap_clone = Arc::clone(&captured);

        let app = Router::new().route(
            "/v1/chat/completions",
            post(move |headers: HeaderMap, Json(body): Json<serde_json::Value>| {
                let cap = Arc::clone(&cap_clone);
                async move {
                    let auth = headers
                        .get("authorization")
                        .and_then(|v| v.to_str().ok())
                        .map(String::from);
                    *cap.lock().unwrap() = (auth, Some(body));
                    Json(serde_json::json!({
                        "choices": [{
                            "message": { "content": "Procédure prête pour PT-1042." }
                        }]
                    }))
                }
            }),
        );

        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let server = tokio::spawn(async move {
            let _ = axum::serve(listener, app).await;
        });

        let config = LlmConfig {
            api_url: normalize_chat_url(&format!("http://{addr}/v1")),
            api_key: "test-secret-key".into(),
            model: "test-model".into(),
        };
        let skill = sample_skill();
        let req = ChatRequest {
            message: "Étalonnage PT-1042".into(),
            lang: "fr".into(),
            skill_id: None,
            history: vec![ChatMessage {
                role: "user".into(),
                content: "Bonjour".into(),
            }],
        };

        let client = build_http_client();
        let reply = call_llm_api(&client, &config, &req, Some(&skill), None, &[skill.clone()])
            .await
            .unwrap();
        assert_eq!(reply, "Procédure prête pour PT-1042.");

        let (auth, body) = captured.lock().unwrap().clone();
        assert_eq!(auth.as_deref(), Some("Bearer test-secret-key"));
        let body = body.unwrap();
        assert_eq!(body["model"], "test-model");
        let msgs = body["messages"].as_array().unwrap();
        assert_eq!(msgs.len(), 3);
        assert_eq!(msgs[0]["role"], "system");
        assert!(msgs[0]["content"].as_str().unwrap().contains("Check PTW and LOTO."));
        assert_eq!(msgs[1]["role"], "user");
        assert_eq!(msgs[1]["content"], "Bonjour");
        assert_eq!(msgs[2]["content"], "Étalonnage PT-1042");

        server.abort();
    }
}
