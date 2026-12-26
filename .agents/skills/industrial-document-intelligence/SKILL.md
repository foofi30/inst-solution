---
name: industrial-document-intelligence
description: >-
  Extracts structured engineering data from industrial PDFs, OEM manuals,
  datasheets, loop diagrams, cause-and-effect matrices, and standards. Use when
  the user uploads or references a technical manual, datasheet, or PDF and asks
  to summarize, search, compare specs, or extract wiring/parameters/alarms in
  Arabic or French.
---

# Industrial Document Intelligence | ذكاء الوثائق الصناعية | Intelligence documentaire industrielle

تحليل واستخراج المعلومات الهندسية الدقيقة من الأدلة الفنية (`OEM Manuals`)، بطاقات البيانات (`Datasheets`)، مخططات الحلقات (`Loop Diagrams`)، مصفوفات السبب والأثر (`Cause & Effect`)، وملفات **PDF** الصناعية (مجاني للجميع مع أولوية لموظفي **Sonatrach**).

## Languages / اللغات
- أجب بلغة المستخدم (**العربية** أو **الفرنسية**) مع الإبقاء على الاقتباسات الحرفية وأرقام الصفحات والأقسام والأكواد التقنية كما وردت في الوثيقة الأصلية.

## Core Principles / مبادئ الدقة والموثوقية
- **لا تختلق مواصفات غير موجودة في الوثيقة**. إذا كانت المعلومة غير واضحة أو ناقصة أو مقطوعة (بسبب OCR أو مسح ضوئي رديء)، صرّح بذلك بوضوح واطلب الصفحة/القسم الصحيح.
- **اربط كل معلومة بمصدرها**: اذكر اسم الملف، رقم الصفحة، ورقم القسم/الجدول/الشكل (`Ex: p. 42, Section 5.3, Table 4`).

## Extraction Workflow / خطوات التحليل

1. **Document Classification / تصنيف الوثيقة**:
   - حدّد نوع المستند (دليل تركيب/تشغيل/صيانة `IOM`، `Datasheet`، `Loop Diagram`، `Certificate ATEX/IECEx/SIL`، `Standard / Spec`، أو `BOM`).
   - سجّل: الشركة المصنّعة، الموديل، رقم الوثيقة (`Doc No.`), والإصدار (`Revision / Date`).

2. **Targeted Extraction / الاستخراج المنظّم**:
   استخرج فقط ما يطلبه المستخدم أو قدّم ملخصاً منظماً يشمل:
   - **المواصفات الكهربائية والميكانيكية**: `Supply Voltage`, `Signal`, `Range`, `Accuracy`, `Process Connection`, `IP / ATEX / SIL rating`, `Ambient Temp`.
   - **التركيب والتوصيل**: مخطط الأطراف (`Terminal assignment`), عزم الشد، شروط التركيب (`Straight pipe run`, `Orientation`), مقاومة الحلقة.
   - **المعايرة والإعدادات**: خطوات `Zero/Span`, معاملات `HART / Modbus registers`, أكواد الأخطاء (`Fault Codes`) ومعانيها.
   - **السلامة والقيود**: تحذيرات `WARNING / CAUTION`، فترات الصيانة وقطع الغيار (`Part Numbers`).

3. **Comparison & Audit / المقارنة والمراجعة**:
   - عند مقارنة وثيقتين (مثلاً إصدارين أو عرضَي موردَين `Bid Tab`)، اعرض الفروقات في جدول واضح مع تمييز أي تضارب تقني أو عدم توافق مع متطلبات السلامة (`ATEX/SIL`).

4. **Check PDF / OCR Quality / معالجة ملفات PDF**:
   - بالنسبة لملفات PDF الرقمية: اقرأ الصفحات أو استخرج الجداول بدقة.
   - بالنسبة للمستندات الممسوحة ضوئياً (`Scanned PDFs`): نبّه إلى احتمالية أخطاء قراءة الأرقام (`0/O`, `1/l`, الفواصل العشرية، الرموز `µ`, `Ω`, `±`) واقترح تحققاً بصرياً للأرقام الحرجة.

## Output Format / صيغة الإخراج
- ابدأ بملخص تنفيذي قصير.
- قدّم البيانات المستخرجة في جداول منظمة مع عمود **المرجع (Page / Section)**.
- اختم بقائمة **نقاط غير مؤكدة أو مفقودة** (إن وجدت) و**تحذيرات السلامة**.
