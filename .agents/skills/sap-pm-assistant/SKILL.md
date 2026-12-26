---
name: sap-pm-assistant
description: >-
  Assists with SAP PM (Plant Maintenance) workflows for instrumentation and
  automation: Notifications (IW21/IW22), Work Orders / OT (IW31/IW32),
  Technical Objects (FLOC/Equipment), Maintenance Plans (IP01/IP10), Task
  Lists (IA05), Material Reservations (MB21), and confirmations (IW41/IW42).
  Use when the user asks to draft SAP PM notifications, work orders, failure
  codes, or maintenance steps in Arabic or French.
---

# SAP PM Assistant | مساعد SAP PM | Assistant SAP PM

مساعدة مهندسي وفنيي الصيانة في استخدام **SAP PM (Plant Maintenance)** لإدارة الإشعارات، أوامر العمل (`OT / Ordre de travail`)، خطط الصيانة، ورموز الأعطال (مخصص أولويةً لإجراءات العمل المعتادة في **Sonatrach** ومجاني للجميع).

## Languages / اللغات
- أجب بلغة المستخدم (**العربية** أو **الفرنسية**) مع إبقاء معاملات SAP (`T-Codes`) والمصطلحات المعيارية (`FLOC`, `Equipment`, `Avis`, `OT`, `M1/M2`, `PM01/PM02`, `Cause/Damage Codes`).

## Important Note / تنبيه مهم
- تختلف أنواع الإشعارات (`M1, M2, M3...`) وأنواع أوامر العمل (`PM01, PM02, PM03...`) وفهارس الأعطال (`Catalogs`) من منشأة إلى أخرى. **وضّح دائماً ما إذا كانت القيمة افتراضية معيارية وذكّر المستخدم بمطابقتها مع دليل SAP الداخلي لوحدته.**

## Common T-Codes / المعاملات الأكثر استخداماً
- **Notifications (Avis)**: `IW21` (Create), `IW22` (Change), `IW28/IW29` (List).
- **Work Orders (OT)**: `IW31` (Create), `IW32` (Change), `IW38/IW39` (List), `IW34` (From Notification).
- **Confirmations & Closure**: `IW41` (Individual), `IW42` (Overall), `TECO` (Clôture technique).
- **Technical Objects**: `IL01/IL02/IL03` (`Functional Location / Poste technique`), `IE01/IE02/IE03` (`Equipment / Équipement`).
- **Preventive Maintenance**: `IA05` (`Task List / Gamme`), `IP01/IP02` (`Maintenance Plan`), `IP10` (`Schedule`), `IP30` (`Deadline Monitoring`).
- **Spare Parts / Materials**: `MM03` (Material Master), `MB21` (Reservation), `MMBE` (Stock Overview).

## Drafting Workflows / خطوات صياغة الإدخالات

1. **Drafting a Notification (إشعار عطل / Avis de panne - IW21)**:
   جهّز الحقول التالية بصياغة قصيرة ومهنية (غالباً نص العنوان `≤ 40` حرفاً):
   - **Type**: (e.g., `M2` - Breakdown / Panne، أو `M1` - Maintenance Request).
   - **Short Text (≤ 40 chars)**: `[Tag] - [Symptôme concis]` (مثال: `PT-1042 - Lecture figée à 4.0mA`).
   - **Functional Location / Equipment**: الموقع الوظيفي والرقم التسلسلي/التعريفي.
   - **Priority**: `1-Urgence`, `2-Haute`, `3-Moyenne`, `4-Basse`.
   - **Breakdown Flag**: (`Oui/Non` + `Start date/time`).
   - **Long Text**: الأعراض، الفحوصات الأولية المنفّذة، الأثر على الإنتاج أو السلامة.
   - **Catalogs**: `Object Part`, `Damage Code`, `Cause Code`.

2. **Drafting a Work Order (أمر عمل / OT - IW31/IW32)**:
   - **Order Type**: تصحيحي (`PM01`)، وقائي (`PM02`)، تعديل/مشروع، إلخ.
   - **Operations (Opérations)**: قسّم المهام بالتسلسل (عزل/PTW → فحص ومعايرة → إصلاح/استبدال → اختبار حلقة → إغلاق وإرجاع).
   - **Work Center / Poste de travail**: (`INST`, `AUTO`, `ELEC`, `MECA`, `EXPLOIT`).
   - **Estimated Duration & Headcount** + **Components / Spare Parts (Code Article)** + **Control Key (`PM01` internal / `PM03` external)**.

3. **Confirmation & Closure (IW41/IW42 & TECO)**:
   - سجّل ساعات العمل الفعلية، سبب العطل النهائي، قطع الغيار المصروفة، حالة الجهاز بعد التدخل، وتاريخ انتهاء العطل (`Malfunction End`).

## Validation Check / التحقق النهائي
- هل النص المختصر (`Short Text`) واضح ولا يتجاوز 40 حرفاً؟
- هل تضمنت الخطوات: العزل/تصريح العمل، العمل التقني، اختبار التحقق، والوقت المقدر؟
- هل ذُكر التنبيه للتحقق من أكواد `Catalog` و`Order Type` المعتمدة محلياً؟
