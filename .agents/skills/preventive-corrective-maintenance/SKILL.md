---
name: preventive-corrective-maintenance
description: >-
  Creates and optimizes preventive (PM) and corrective (CM) maintenance plans,
  checklists, spare parts lists, and reliability actions (MTBF/MTTR/RCM/FMEA)
  for instrumentation and automation equipment. Use when the user requests
  maintenance schedules, inspection checklists, or maintenance strategy in
  Arabic or French.
---

# Preventive & Corrective Maintenance | الصيانة الوقائية والتصحيحية | Maintenance préventive et corrective

تنظيم وإعداد خطط الصيانة الوقائية (**PM**)، التصحيحية (**CM**)، وقوائم الفحص الدورية لأجهزة القياس وأنظمة الأتمتة (متاح للجميع مع أولوية لمتطلبات منشآت **Sonatrach**).

## Languages / اللغات
- أجب باللغة المطلوبة (**العربية** أو **الفرنسية**) مع إبقاء مصطلحات الصيانة المعيارية (`PM`, `CM`, `PdM`, `MTBF`, `MTTR`, `RCM`, `FMEA`, `BOM`, `LOTO`, `PTW`).

## Steps / خطوات العمل

1. **Classify Equipment & Criticality / تصنيف المعدات والأهمية**:
   - حدّد الفئة (`Transmitter`, `Control Valve`, `PLC/DCS Rack`, `Analyzer`, `F&G Detector`, `UPS/Power Supply`).
   - صنّف الحرجة (`Criticality A / B / C`) بناءً على أثر العطل على السلامة (`HSE`)، البيئة، والإنتاج.

2. **Preventive Maintenance Plan (PM) / خطة الصيانة الوقائية**:
   - قسّم المهام حسب الدورية المناسبة:
     - **Quotidienne / يومية**: قراءة مؤشرات الأعطال (`Diagnostic LEDs`), الإنذارات النشطة.
     - **Mensuelle / شهرية**: فحص بصري، تسربات هواء/عملية، نظافة الخزائن والفلاتر، جهد `24 VDC`.
     - **Trimestrielle / فصلية**: `Bump test` لكواشف الغاز (`F&G`)، فحص `UPS` والبطاريات، النسخ الاحتياطي لـ `PLC/DCS`.
     - **Annuelle / سنوية**: معايرة كاملة (`Calibration`)، اختبار `Loop Check` و`PST/FST` لحلقات السلامة (`SIS`)، تنظيف `Impulse lines` وفحص أغشية الصمامات.

3. **Corrective Maintenance Workflow (CM) / مسار الصيانة التصحيحية**:
   - الاستلام والتصنيف (`Priorité / Urgence`).
   - تحليل الأعراض والسبب الجذري (`RCA / 5 Whys`).
   - العزل الآمن (`LOTO / PTW`) والإصلاح أو الاستبدال (`Plug & Play` + إعادة التهيئة `Configuration`).
   - الاختبار الوظيفي وإرجاع المعدة للخدمة + تحديث سجل الصيانة (`SAP PM`).

4. **Spare Parts & Tools / قطع الغيار والأدوات**:
   - اذكر قطع الغيار الحرجة (`Critical Spares`), الأدوات الخاصة، ومتطلبات الـ `HSE / EPI (PPE)`.

5. **Reliability Indicators / مؤشرات الأداء والموثوقية**:
   - عند توفر بيانات الأعطال، احسب وفسّر:
     - `MTBF = Total Operating Time / Number of Failures`
     - `MTTR = Total Repair Time / Number of Failures`
     - `Availability (%) = (MTBF / (MTBF + MTTR)) × 100`

## Output Format / قالب جدول خطة الصيانة

| Fréquence / الدورية | Tâche / المهمة | Équipement / المعدة | État requis (Marche / Arrêt) | Outils & EPI | Critère d'acceptation / معيار القبول |
| :--- | :--- | :--- | :---: | :--- | :--- |
| | | | | | |

## Validation Check / التحقق النهائي
- هل تم تضمين شرط التشغيل (أثناء العمل أم يتطلب توقف `Arrêt / Shutdown`)؟
- هل حُدّدت متطلبات السلامة (`LOTO`, `PTW`, `ATEX`) ومعايير القبول الواضحة؟
- هل توجد قائمة بقطع الغيار الحرجة والتوصية الزمنية للتنفيذ؟
