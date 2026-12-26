use serde::Serialize;
use std::fs;
use std::path::Path;

#[derive(Debug, Clone, Serialize)]
pub struct SkillMeta {
    pub id: String,
    pub order: u8,
    pub title_ar: String,
    pub title_fr: String,
    pub category: String,
    pub description: String,
    pub content: String,
    pub has_helper: bool,
    pub helper_label: Option<String>,
    pub keywords: Vec<String>,
}

fn static_info<'a>(id: &'a str) -> (u8, &'a str, &'a str, &'static str, &'static [&'static str], Option<&'static str>) {
    match id {
        "calibration-procedures" => (
            1,
            "إجراءات المعايرة",
            "Procédures d'étalonnage",
            "field",
            &["calibration", "étalonnage", "معايرة", "as-found", "as-left", "hart", "zero", "span", "fluke", "loop check"],
            None,
        ),
        "plc-dcs-scada-assistance" => (
            2,
            "مساعدة PLC / DCS / SCADA",
            "Assistance PLC / DCS / SCADA",
            "automation",
            &["plc", "dcs", "scada", "pid", "modbus", "profibus", "profinet", "opc", "esd", "sis", "hmi", "siemens", "honeywell", "yokogawa", "أتمتة", "تحكم"],
            None,
        ),
        "preventive-corrective-maintenance" => (
            3,
            "الصيانة الوقائية والتصحيحية",
            "Maintenance préventive & corrective",
            "maintenance",
            &["maintenance", "pm", "cm", "mtbf", "mttr", "rcm", "fmea", "صيانة", "وقائية", "تصحيحية", "جدول", "قطع غيار", "spares"],
            None,
        ),
        "industrial-document-intelligence" => (
            4,
            "ذكاء الوثائق الصناعية (PDF)",
            "Intelligence documentaire (PDF & Manuels)",
            "engineering",
            &["pdf", "manual", "datasheet", "manuel", "وثيقة", "دليل", "مواصفات", "كتالوج", "atex", "oem", "document"],
            None,
        ),
        "pid-analysis" => (
            5,
            "تحليل مخططات P&ID",
            "Analyse des schémas P&ID",
            "engineering",
            &["p&id", "pid", "isa-5.1", "isa", "loop", "interlock", "psv", "fc", "fo", "مخطط", "رموز", "صمام"],
            None,
        ),
        "industrial-troubleshooting" => (
            6,
            "تشخيص الأعطال الصناعية",
            "Dépannage & diagnostic industriel",
            "field",
            &["troubleshoot", "fault", "panne", "défaut", "عطل", "تشخيص", "rca", "5 whys", "drift", "hunting", "open loop", "4-20", "0 ma", "إنذار", "alarm"],
            None,
        ),
        "sap-pm-assistant" => (
            7,
            "مساعد SAP PM",
            "Assistant SAP PM",
            "maintenance",
            &["sap", "iw21", "iw22", "iw31", "iw32", "iw41", "floc", "ot", "avis", "notification", "ip01", "ia05", "teco", "mb21", "إشعار", "أمر عمل"],
            None,
        ),
        "technical-reports-generator" => (
            8,
            "مولّد التقارير التقنية",
            "Générateur de rapports techniques",
            "maintenance",
            &["report", "rapport", "تقرير", "intervention", "تدخل", "passation", "مناوبة", "handover", "template", "قالب"],
            Some("resources/report-template.md"),
        ),
        "industrial-calculations" => (
            9,
            "الحسابات الصناعية",
            "Calculs industriels",
            "engineering",
            &["calc", "calcul", "حساب", "ma", "dp", "flow", "تدفق", "level", "مستوى", "pt100", "rtd", "resistance", "مقاومة", "cv", "kv", "error", "خطأ"],
            Some("scripts/inst_calc.py"),
        ),
        "3d-equipment-visualization" => (
            10,
            "التصور ثلاثي الأبعاد للمعدات",
            "Visualisation 3D des équipements",
            "viz3d",
            &["3d", "three.js", "webgl", "glb", "gltf", "viewer", "exploded", "مجسم", "ثلاثي الأبعاد", "عرض"],
            None,
        ),
        "linkworks-3d-modeling" => (
            11,
            "النمذجة ثلاثية الأبعاد — LinkWorks",
            "LinkWorks — Modélisation 3D",
            "viz3d",
            &["linkworks", "cad", "step", "iges", "ifc", "bim", "digital twin", "metadata", "نمذجة", "توأم رقمي"],
            None,
        ),
        _ => (99, id, id, "engineering", &[], None),
    }
}

fn parse_description(content: &str) -> String {
    let mut in_fm = false;
    let mut in_desc = false;
    let mut desc_lines: Vec<String> = Vec::new();
    for (idx, line) in content.lines().enumerate() {
        let trimmed = line.trim();
        if idx == 0 && trimmed == "---" {
            in_fm = true;
            continue;
        }
        if in_fm && trimmed == "---" {
            break;
        }
        if !in_fm {
            continue;
        }
        if let Some(rest) = trimmed.strip_prefix("description:") {
            in_desc = true;
            let rest_t = rest.trim();
            if !rest_t.is_empty() && rest_t != ">-" && rest_t != ">" && rest_t != "|" {
                desc_lines.push(rest_t.to_string());
            }
            continue;
        }
        if in_desc {
            if line.starts_with(' ') || line.starts_with('\t') {
                desc_lines.push(trimmed.to_string());
            } else {
                break;
            }
        }
    }
    desc_lines.join(" ")
}

pub fn load_skills(root: &Path) -> Vec<SkillMeta> {
    let skills_dir = root.join(".agents").join("skills");
    let Ok(entries) = fs::read_dir(&skills_dir) else {
        return Vec::new();
    };

    let mut items = Vec::new();
    for entry in entries.flatten() {
        let path = entry.path();
        if !path.is_dir() {
            continue;
        }
        let Some(id) = path.file_name().and_then(|s| s.to_str()).map(String::from) else {
            continue;
        };
        let skill_file = path.join("SKILL.md");
        let Ok(content) = fs::read_to_string(&skill_file) else {
            continue;
        };
        let (order, title_ar, title_fr, category, kw, helper) = static_info(&id);
        let title_ar = title_ar.to_string();
        let title_fr = title_fr.to_string();
        let description = parse_description(&content);
        let has_helper = helper
            .map(|rel| path.join(rel).is_file())
            .unwrap_or(false);

        items.push(SkillMeta {
            id,
            order,
            title_ar,
            title_fr,
            category: category.to_string(),
            description,
            content,
            has_helper,
            helper_label: helper.map(String::from),
            keywords: kw.iter().map(|s| s.to_string()).collect(),
        });
    }

    items.sort_by_key(|s| (s.order, s.id.clone()));
    items
}
