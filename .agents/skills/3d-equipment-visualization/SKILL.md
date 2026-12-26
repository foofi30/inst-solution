---
name: 3d-equipment-visualization
description: >-
  Guides interactive 3D visualization of industrial instrumentation and plant
  equipment (control valves, transmitters, manifolds, separators, pumps,
  cabinets) using web technologies (Three.js, WebGL, GLTF/GLB) for training,
  inspection, and tag-linked overlays. Use when the user asks to design,
  build, review, or optimize a 3D equipment viewer in Arabic or French.
---

# 3D Equipment Visualization | التصور ثلاثي الأبعاد للمعدات | Visualisation 3D des équipements

تصميم وبناء وتنظيم واجهات عرض وتصور ثلاثي الأبعاد (**3D**) تفاعلية لمعدات القياس والتحكم والوحدات الصناعية لأغراض التدريب، الصيانة، والفحص البصري (متاح للجميع، مع أولوية لمستخدمي **Sonatrach**).

## Languages / اللغات
- أجب بلغة المستخدم (**العربية** أو **الفرنسية**) مع الحفاظ على مصطلحات الـ 3D والويب (`GLB/GLTF`, `OrbitControls`, `PBR`, `LOD`, `Raycasting`, `Hotspots`, `Exploded View`).

## Workflow / خطوات التصميم والتنفيذ

1. **Define Visualization Goal & Asset Scope / تحديد الهدف ونطاق المعدة**:
   - الغرض: شرح تعليمي لمكونات الجهاز (`Exploded View / Vue éclatée`)، محاكاة موقع التركيب (`Mounting / Impulse Lines`)، أو ربط بيانات تشغيلية (`Digital Twin / Live Tags`).
   - حدّد المعدات المطلوبة، مستوى التفاصيل (`LOD`)، ونوع العرض (متصفح ويب خفيف، أجهزة لوحية ميدانية، أو شاشة غرفة تحكم).

2. **Asset & Scene Standards / معايير النماذج والمشهد**:
   - **الصيغة الموصى بها للويب**: `glTF 2.0 / .glb` مع ضغط `Draco` أو `Meshopt` عند كبر الحجم.
   - **تسمية العُقد (`Mesh Naming`)**: اربط أسماء الأجزاء برموز **Tag** حقيقية (مثال: `PT_1042_Body`, `FCV_201_Actuator`, `FCV_201_Positioner`) لتسهيل النقر والعزل والإخفاء.
   - **الوحدات والمحاور**: التزم بالنظام المتري (`1 unit = 1 meter`) واتجاه المحاور المعياري (`Y-Up` في Three.js / glTF).

3. **Interactive Features / المزايا التفاعلية المقترحة**:
   - **Camera Presets**: عرض أمامي، علوي، منظوري (`Isometric`)، وتكبير على نقاط الصيانة (`Focus on Tag`).
   - **Hotspots & Info Panels**: إظهار بطاقة بيانات الجهاز (`Tag`, `Range`, `Model`, `Calibration Status`, `Last SAP OT`) باللغة العربية أو الفرنسية (مع دعم `RTL` للعربية).
   - **Exploded View & Cutaway**: فصل أجزاء الصمام/المرسل (جسم، غشاء، نابض، `Positioner`) أو شفافية (`X-Ray`) لشرح مبدأ العمل.
   - **Color Status Coding**: تمييز الحالة بصرياً (أخضر = `OK`, أصفر = `Warning`, أحمر = `Fault/Trip`, أزرق = `Bypass/Maintenance`).

4. **Performance & Safety / الأداء والدقة**:
   - راقب عدد المضلعات (`Triangles`)، حجم الخامات (`Textures ≤ 2K`)، ودعم الأجهزة الضعيفة.
   - ضع تنبيهاً واضحاً إذا كان النموذج **توضيحياً/تعليمياً** وليس نموذجاً هندسياً معتمداً للأبعاد الدقيقة (`As-Built CAD`).

## Validation Check / التحقق النهائي
- هل النموذج والتسميات متوافقة مع `glTF/GLB` ونظام الوحدات المتري؟
- هل تدعم الواجهة العربية (`RTL`) والفرنسية (`LTR`) وسهلة الاستخدام على الهاتف والحاسوب؟
- هل ذُكرت ملاحظة التفريق بين النموذج التوضيحي والنموذج الهندسي المعتمد (`As-Built`)؟
