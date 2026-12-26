use crate::skills::SkillMeta;
use serde::{Deserialize, Serialize};
use std::env;

#[derive(Debug, Deserialize)]
pub struct ChatRequest {
    pub message: String,
    #[serde(default = "default_lang")]
    pub lang: String,
    pub skill_id: Option<String>,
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

pub fn llm_configured() -> bool {
    env::var("LLM_API_KEY").map(|v| !v.trim().is_empty()).unwrap_or(false)
        && env::var("LLM_API_URL").map(|v| !v.trim().is_empty()).unwrap_or(false)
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
    let matched = if let Some(ref sid) = req.skill_id {
        skills.iter().find(|s| &s.id == sid)
    } else {
        skills
            .iter()
            .map(|s| (score_skill(s, &req.message), s))
            .filter(|(sc, _)| *sc > 0)
            .max_by_key(|(sc, _)| *sc)
            .map(|(_, s)| s)
    };

    let safety_note = if is_fr {
        "Sécurité : Vérifiez toujours le PTW, l'isolation LOTO, la conformité ATEX et l'approbation salle de contrôle avant tout bypass ESD/SIS."
            .to_string()
    } else {
        "تنبيه السلامة: تحقق دائماً من تصريح العمل (PTW)، العزل (LOTO)، ملاءمة ATEX، وموافقة غرفة التحكم قبل أي Bypass على أنظمة ESD/SIS."
            .to_string()
    };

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
                 لتفعيل الردود التوليدية الكاملة بالذكاء الاصطناعي لاحقاً، اضبط متغيرات البيئة: `LLM_API_URL` و`LLM_API_KEY` و`LLM_MODEL`.",
                id = skill.id
            )
        };

        let quick_actions = match skill.id.as_str() {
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
        };

        ChatResponse {
            mode: if llm_configured() {
                "llm_ready_fallback"
            } else {
                "local_router"
            },
            matched_skill_id: Some(skill.id.clone()),
            matched_skill_title: Some(title),
            reply,
            quick_actions,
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
