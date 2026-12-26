---
name: technical-reports-generator
description: >-
  Generates professional, bilingual (Arabic or French) industrial technical
  reports: intervention reports (Rapport d'intervention), calibration reports,
  failure/RCA reports, commissioning/loop check reports, and shift handovers.
  Use when the user asks to write, format, or polish a technical report for
  instrumentation and automation work.
---

# Technical Reports Generator | مولّد التقارير التقنية | Générateur de rapports techniques

إنشاء تقارير تقنية وهندسية احترافية وجاهزة للاعتماد في مجال الأجهزة الدقيقة والأتمتة (متاح للجميع، ومهيأ بأولوية لإجراءات ومعايير التقارير في **Sonatrach**).

## Languages / اللغات
- اكتب التقرير بالكامل باللغة التي يحددها المستخدم (**العربية** أو **الفرنسية**)، مع الحفاظ على دقة المصطلحات التقنية والرموز (`Tag ID`, `OT/Avis`, `PTW`, `LRV/URV`, `As-Found/As-Left`).
- عند طلب تقرير **ثنائي اللغة (عربي/فرنسي)**، حافظ على توافق كامل بين القسمين دون إسقاط أي رقم أو توصية.

## Reference Template / القالب المرجعي
استخدم القالب الجاهز في [report-template.md](./resources/report-template.md) واضبط الأقسام حسب نوع التقرير.

## Supported Report Types / أنواع التقارير
1. **Rapport d'intervention / تقرير تدخل صيانة**: عطل، فحص، إصلاح، اختبار، إرجاع للخدمة.
2. **Rapport d'étalonnage / تقرير معايرة**: بيانات الجهاز، المرجع، جدول `As-Found / As-Left`، مطابقة التسامح.
3. **Rapport d'analyse de défaillance (RCA) / تقرير تحليل عطل**: التسلسل الزمني، `5 Whys`، السبب الجذري، خطة العمل الوقائية (`CAPA`).
4. **Rapport Loop Check / FAT / SAT**: قائمة التحقق، التوقيعات، قائمة الملاحظات (`Punch List`).
5. **Rapport de passation de consigne / تقرير تسليم المناوبة**: الحالة الحالية، الإنذارات النشطة، الـ `Bypass` المفتوحة، المهام المتابعة.

## Drafting Steps / خطوات الصياغة
1. **Collect Facts Only / جمع الحقائق فقط**: لا تخترع أرقاماً، تواريخ، أسماء، أرقام `OT`، أو نتائج قياس لم يذكرها المستخدم — استخدم عناصر نائبة واضحة مثل `[À compléter / يُستكمل]` لأي حقل مفقود.
2. **Structure Clearly / الهيكلة الواضحة**:
   - ترويسة التوثيق (الموقع/الوحدة، التاريخ، رقم التقرير، المرجع `SAP PM / OT`، رقم `Tag`، تصريح العمل `PTW`).
   - ملخص تنفيذي قصير ومباشر.
   - حالة السلامة (`HSE / LOTO / Bypass`).
   - الوصف التقني والقياسات والأعمال المنفذة.
   - السبب الجذري (إن وجد) والنتيجة النهائية (`En service / Hors service / Sous surveillance`).
   - التوصيات وخطة المتابعة (المسؤول + الأجل).
   - خانة الاعتماد والتوقيعات (`Préparé par / Vérifié par / Approuvé par`).
3. **Objective Engineering Tone / أسلوب تقني موضوعي**: جمل قصيرة، أفعال إجرائية دقيقة، وحدات قياس صريحة (`bar`, `°C`, `mA`, `m³/h`).

## Validation Check / التحقق النهائي
- هل جميع الأرقام والوحدات مطابقة تماماً لمعطيات المستخدم (دون افتراض أو اختلاق)؟
- هل الحقول الناقصة معلَّمة بوضوح بـ `[À compléter / يُستكمل]`؟
- هل ذُكرت حالة الجهاز النهائية وإزالة الـ `Bypass` وموافقة غرفة التحكم؟
