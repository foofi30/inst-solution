---
name: linkworks-3d-modeling
description: >-
  Guides 3D modeling, assembly structuring, CAD/BIM data preparation,
  tag-to-metadata linking, and interoperability workflows for LinkWorks – 3D
  Modeling & Visualization in instrumentation and automation projects. Use when
  the user works on LinkWorks 3D models, plant digital twins, or CAD-to-3D
  asset pipelines in Arabic or French.
---

# LinkWorks – 3D Modeling & Visualization | النمذجة والتصور ثلاثي الأبعاد عبر LinkWorks

منهجية منظّمة لإعداد النماذج ثلاثية الأبعاد (**3D Modeling**)، تنظيم التجميعات (`Assemblies`)، ربط الرموز الصناعية والبيانات الوصفية (`Metadata`)، وتجهيز ملفات العرض والتكامل ضمن مسار **LinkWorks – 3D Modeling & Visualization** (مجاني للجميع مع أولوية لمشاريع **Sonatrach**).

## Languages / اللغات
- أجب بلغة المستخدم (**العربية** أو **الفرنسية**) مع إبقاء أسماء الصيغ والمعايير التقنية (`STEP`, `IGES`, `IFC`, `OBJ`, `FBX`, `glTF/GLB`, `P&ID Tag`, `FLOC`).

## Important Grounding Rule / قاعدة التحقق وعدم الافتراض
- قبل اقتراح خطوات خاصة بواجهة برمجية (`API`) أو إضافات (`Plugins`) داخلية لـ **LinkWorks**، تحقّق من الملفات الموجودة في المستودع أو اسأل المستخدم عن **الإصدار الدقيق، صيغ الإدخال/الإخراج المستخدمة، وأسلوب التكامل**؛ ولا تختلق أوامر أو واجهات برمجية غير موثقة.

## Modeling & Visualization Pipeline / خطوات مسار العمل

1. **Scope & Input Verification / تحديد النطاق والمدخلات**:
   - اجمع المرجع الهندسي المتوفر: مخططات **P&ID**، رسومات ثنائية الأبعاد (`DXF/DWG/PDF`)، نماذج CAD (`STEP/IGES/SolidWorks/AutoCAD/Navisworks`)، أو صور وقياسات ميدانية (`As-Built`).
   - حدّد دقة النموذج المطلوبة: تصوّر عام للتدريب، محاكاة تركيب وصيانة (`Clearance / Access`)، أو توأم رقمي مرتبط ببيانات `SAP PM / DCS`.

2. **Clean Geometry & Hierarchy / تنظيف الهندسة وبناء الشجرة الهرمية**:
   - نظّف الأجسام غير الضرورية (`Internal fasteners` المخفية، الأسطح المكررة، الثقوب غير الظاهرة) لتخفيف الوزن.
   - وحّد المقياس (**المتر** أو **المليمتر** بوضوح)، نقطة الأصل (`Origin`), وتوجيه المحاور (`Coordinate System`).
   - رتّب الشجرة الهرمية وفق البنية الصناعية:
     `Site → Unit / Zone → Area / Skid → Equipment (Tag) → Sub-Assembly / Instrument`

3. **Tag & Metadata Linking / ربط الرموز والبيانات**:
   لكل معدة أو أداة قياس داخل النموذج، حضّر جدول ربط موحّد (`JSON / CSV`):
   - `model_node_name`: اسم العقدة داخل ملف الـ 3D.
   - `tag_id`: رمز الجهاز وفق `ISA-5.1` (مثال: `FT-3012`).
   - `sap_floc` / `equipment_id`: الربط مع **SAP PM** (إن وجد).
   - `pid_ref`: رقم مخطط **P&ID**.
   - `metadata`: نوع الجهاز، `Range`، `Fluid`، `Fail Action`، `ATEX Zone`، وروابط الأدلة الفنية (`OEM PDF`).

4. **Materials, Visualization & Export / الخامات والتصدير**:
   - طبّق ترميز ألوان واضح للأنابيب والخدمات (غاز، نفط، ماء إطفاء، هواء أجهزة `Instrument Air`) متوافق مع معيار الموقع.
   - استخدم الصيغة المناسبة حسب الهدف:
     - **التبادل الهندسي الدقيق (CAD)**: `STEP (.stp)` أو `IGES (.igs)`.
     - **التنسيق الإنشائي والبيانات (BIM)**: `IFC`.
     - **العرض التفاعلي والويب (LinkWorks Viewer / WebGL)**: `glTF 2.0 / .glb` (أو `FBX/OBJ` كوسيط).

5. **Quality Assurance / ضبط الجودة قبل التسليم**:
   - التحقق من عدم وجود أسطح معكوسة (`Inverted Normals`)، تداخلات غير منطقية (`Clashes`)، أو عقد بدون اسم.
   - التأكد من مطابقة كل `Tag` داخل النموذج مع قائمة الأجهزة (`Instrument Index`) ومخطط `P&ID`.

## Validation Check / التحقق النهائي
- هل تم التحقق من إصدار وصيغ **LinkWorks** الفعلية دون افتراض واجهات غير مؤكدة؟
- هل الشجرة الهرمية وأسماء العقد مطابقة لرموز `ISA-5.1` وجدول البيانات الوصفية (`Metadata`)؟
- هل أرفقت ملاحظة توثّق إن كان النموذج لأغراض العرض/التدريب أم `As-Built`؟
