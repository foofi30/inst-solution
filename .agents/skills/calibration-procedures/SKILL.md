---
name: calibration-procedures
description: >-
  Guides instrumentation calibration procedures (معايرة الأجهزة الصناعية /
  Étalonnage des instruments) for pressure, temperature, flow, level, control
  valves, and gas detectors (4–20 mA, HART, RTD/TC). Use when the user asks to
  prepare, execute, review, or document a calibration procedure, loop check, or
  as-found/as-left sheet in Arabic or French.
---

# Calibration Procedures | إجراءات المعايرة | Procédures d'étalonnage

دليل عملي وموحد لإعداد وتنفيذ وتوثيق عمليات معايرة أجهزة القياس والتحكم (Instrumentation) في المنشآت الصناعية والنفطية (مع أولوية لمعايير وسياقات عمل **Sonatrach**، وبصيغة متاحة ومجانية للجميع).

## Languages / اللغات
- أجب بلغة المستخدم (**العربية** أو **الفرنسية**) مع إبقاء المصطلحات والرموز التقنية المعيارية كما هي (`4–20 mA`, `HART`, `LRV/URV`, `As-Found / As-Left`, `PT/TT/FT/LT`, `PTW`, `ATEX`).

## Safety Prerequisites / متطلبات السلامة (Prérequis HSE)
1. **Permis de travail (PTW / تصريح العمل)**: تحقق من صلاحية تصريح العمل الساخن أو البارد ودخول المنطقة المصنفة (`ATEX Zone 0/1/2`).
2. **Isolation & LOTO (العزل وتأمين الطاقة)**: اعزل الجهاز هيدروليكياً/هوائياً وكهربائياً عند الحاجة، وفرّغ الضغط بأمان (`Drain / Vent`).
3. **Bypass / Forçage (تجاوز الإشارة)**: عند معايرة جهاز مربوط بحلقة تحكم (`PID`) أو نظام سلامة (`ESD/SIS`)، اطلب موافقة غرفة التحكم (`Salle de contrôle`) ووثّق الـ `Bypass` وإعادة التفعيل.
4. **Calibrated Reference (معيار القياس)**: تأكد من سريان شهادة معايرة جهاز الاختبار (`Fluke`, `Druck`, `HART Communicator`, `Dry Block`, `Dead Weight Tester`) ودقته (يفضّل نسبة `TAR ≥ 4:1`).

## Step-by-Step Procedure / خطوات التنفيذ

1. **Identify Instrument & Scope / تحديد الجهاز والبيانات**:
   - `Tag Number`, `Location / Unité`, `Manufacturer & Model`, `Serial Number`.
   - `Measuring Range (LRV – URV)`, `Output Signal (4–20 mA, HART, 0–10 V, Fieldbus)`, `Tolerance / MPE (Erreur maximale tolérée)`.
2. **Visual & Mechanical Inspection / الفحص البصري والميكانيكي**:
   - فحص التوصيلات، العلبة (`IP rating`, `Glands`), خطوط النبض (`Impulse lines`), الصمام ثلاثي/خماسي الفتحات (`Manifold 3/5 valves`), الصدأ، والتسربات.
3. **As-Found Check / القياس قبل التعديل (État initial)**:
   - طبّق نقاط المعايرة القياسية (5 نقاط صعوداً ثم نزولاً لاكتشاف الـ `Hysteresis`): **0%, 25%, 50%, 75%, 100%**.
   - قارن القراءة الفعلية مع القيمة النظرية واحسب الخطأ بالنسبة للـ `Span`:
     `Error (%) = ((Measured - Expected) / Span) × 100`
4. **Adjustment / الضبط (إن لزم الأمر)**:
   - اضبط `Zero` و`Span` (أو `Zero Trim` / `Sensor Trim` / `DAC Trim` عبر `HART` أو `Field Communicator`).
   - لصمامات التحكم (`Control Valves`): تحقق من `Bench Set`, `Fail Action (FC/FO)`, `Deadband`, `Positioner Auto-calibration`, وزمن الاستجابة (`Stroking time`).
5. **As-Left Verification / القياس بعد التعديل (État final)**:
   - أعد اختبار النقاط الـ 5 (صعوداً ونزولاً) للتأكد من بقاء جميع القراءات داخل التسامح (`Within Tolerance`).
6. **Restoration & Loop Test / الإرجاع واختبار الحلقة**:
   - أعد توصيل الإشارة، أزل الـ `Bypass`، تحقّق من تطابق القراءة مع نظام **DCS/SCADA/PLC**، وأعد الجهاز للخدمة بالتنسيق مع المشغّل (`Opérateur`).

## Output Template / قالب بطاقة المعايرة (Fiche d'étalonnage)

| Point (%) | Input (EU) | Expected (mA) | As-Found (mA) | Error As-Found (%) | As-Left (mA) | Error As-Left (%) | Status (OK/NOK) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| 0% | `LRV` | 4.000 | | | | | |
| 25% | | 8.000 | | | | | |
| 50% | | 12.000 | | | | | |
| 75% | | 16.000 | | | | | |
| 100% | `URV` | 20.000 | | | | | |

## Validation Check / التحقق النهائي
- هل تم تسجيل قيم `As-Found` و`As-Left` ومقارنتها بالتسامح المسموح؟
- هل تم ذكر شهادة وتاريخ صلاحية جهاز المرجع (`Étalon`)؟
- هل تم تأكيد إزالة جميع الـ `Bypass` ومطابقة القراءة على `DCS/SCADA`؟
- هل ذُكرت التوصية النهائية (إرجاع للخدمة / استبدال / صيانة تصحيحية)؟
