# inst-solution
Industrial AI Assistant for Instrumentation & Automation

- **Live App / الرابط المباشر:** https://inst-solution.onrender.com

## Specifications — Version V1 / المواصفات العامة

- **Languages / اللغات**: العربية (Arabic) & Français (French)
- **Domain / المجال**: Instrumentation & Automation
- **Audience / الجمهور**: مجاني للجميع، مع أولوية لموظفي **Sonatrach** / Gratuit pour tous, avec priorité pour le personnel de **Sonatrach**

## V1 Skills (`.agents/skills/`)

| # | Skill | Folder / Link | Supporting Files |
| :-: | :--- | :--- | :--- |
| 1 | Calibration Procedures | [calibration-procedures](.agents/skills/calibration-procedures/SKILL.md) | — |
| 2 | PLC / DCS / SCADA Assistance | [plc-dcs-scada-assistance](.agents/skills/plc-dcs-scada-assistance/SKILL.md) | — |
| 3 | Preventive & Corrective Maintenance | [preventive-corrective-maintenance](.agents/skills/preventive-corrective-maintenance/SKILL.md) | — |
| 4 | Industrial Document Intelligence (PDF & Manuals) | [industrial-document-intelligence](.agents/skills/industrial-document-intelligence/SKILL.md) | — |
| 5 | P&ID Analysis | [pid-analysis](.agents/skills/pid-analysis/SKILL.md) | — |
| 6 | Industrial Troubleshooting | [industrial-troubleshooting](.agents/skills/industrial-troubleshooting/SKILL.md) | — |
| 7 | SAP PM Assistant | [sap-pm-assistant](.agents/skills/sap-pm-assistant/SKILL.md) | — |
| 8 | Technical Reports Generator | [technical-reports-generator](.agents/skills/technical-reports-generator/SKILL.md) | [report-template.md](.agents/skills/technical-reports-generator/resources/report-template.md) |
| 9 | Industrial Calculations | [industrial-calculations](.agents/skills/industrial-calculations/SKILL.md) | [inst_calc.py](.agents/skills/industrial-calculations/scripts/inst_calc.py) |
| 10 | 3D Equipment Visualization | [3d-equipment-visualization](.agents/skills/3d-equipment-visualization/SKILL.md) | — |
| 11 | LinkWorks – 3D Modeling & Visualization | [linkworks-3d-modeling](.agents/skills/linkworks-3d-modeling/SKILL.md) | — |

## Rust Web UI (`Axum`) / واجهة الويب بلغة Rust

```bash
# Run unit tests
cargo test

# Start the web server (default port 3000)
cargo run
```

Open `http://localhost:3000` to access:
- **Skills Dashboard (AR/FR · RTL/LTR)** loaded live from `.agents/skills/*/SKILL.md`
- **Industrial Calculations** powered by Rust (`/api/calc/*`: 4–20 mA, DP flow, hydrostatic level, Pt100, loop resistance, calibration error, MTBF/MTTR)
- **Calibration Sheet** (5-point As-Found / As-Left, print-ready)
- **Technical Report Generator** (Arabic, French, or bilingual, copy / download `.md` / print)
- **3D Equipment Viewer** (interactive control valve `FCV-201`, transmitter `PT-1042`, separator skid `V-101` with exploded view & X-ray)
- **Industrial Assistant** (`/api/chat` wired to any OpenAI-compatible LLM API via `LLM_API_URL`, `LLM_API_KEY`, `LLM_MODEL`, with automatic skill injection and local router fallback)

### Connecting an LLM API / ربط واجهة الذكاء الاصطناعي

> **Security / أمان:** Never paste your API key inside `README.md` or commit it to GitHub. Set it only as an environment variable locally or in your cloud host's secret settings.

Example with **Gemini** (OpenAI-compatible endpoint):

```bash
export LLM_API_URL="https://generativelanguage.googleapis.com/v1beta/openai"
export LLM_API_KEY="YOUR_GEMINI_API_KEY"
export LLM_MODEL="gemini-3.5-flash-lite"
cargo run
```

Other OpenAI-compatible providers (OpenAI, Groq, OpenRouter, DeepSeek, or local Ollama where `LLM_API_KEY` is optional) work the same way. When configured, `/api/chat` injects the matched skill's `SKILL.md` (and Markdown reference templates such as `report-template.md`) into the system prompt and supports multi-turn conversation history. If unset or unreachable, it falls back automatically to the local keyword router.

## Cloud Hosting (Phone & Web) / الاستضافة السحابية

This repository includes a [`Dockerfile`](Dockerfile), [`.dockerignore`](.dockerignore), and [`render.yaml`](render.yaml) so you can host it and open it directly from your phone via HTTPS:

- **Render (Free tier Blueprint):**
  1. Go to [Render Blueprint Deploy](https://render.com/deploy?repo=https://github.com/foofi30/inst-solution) and connect GitHub.
  2. When prompted for `LLM_API_KEY`, enter your Gemini API key securely (it is **never** stored in GitHub).
  3. Wait for the Docker build to finish, then open your generated `https://*.onrender.com` link from your phone or PC.
- **Railway / Fly.io / Docker:**
  Deploy directly from this repository (auto-detects `Dockerfile`) and set `LLM_API_URL`, `LLM_MODEL`, and `LLM_API_KEY` in the platform's environment variables.

