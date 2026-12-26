---
name: pid-analysis
description: >-
  Reads, interprets, and reviews Piping and Instrumentation Diagrams (P&ID)
  using ISA-5.1 / ISO 14617 tagging and symbols, control loops, interlocks,
  valve fail positions, and safety instruments (PSV, ESD, F&G). Use when the
  user shares a P&ID or asks to explain tags, trace loops, or check
  instrumentation consistency in Arabic or French.
---

# P&ID Analysis | تحليل مخططات P&ID | Analyse des schémas P&ID

قراءة وتحليل ومراجعة مخططات الأنابيب والأجهزة (**P&ID**) وفق معايير **ISA-5.1 / ISO 14617** (مجاني للجميع، مع أولوية لمهندسي وفنيي **Sonatrach**).

## Languages / اللغات
- أجب بلغة المستخدم (**العربية** أو **الفرنسية**) مع الحفاظ على رموز **ISA-5.1** والأرقام التعريفية للخطوط والمعدات (`Line Numbers`, `Tag IDs`).

## Analysis Workflow / خطوات التحليل

1. **Legend & Standards Check / التحقق من الدليل والمعيار**:
   - تحقّق من مفتاح الرموز (`Legend Sheet`) للمشروع قبل التفسير النهائي؛ لأن بعض المشاريع تستخدم ترميزاً خاصاً.
   - نبّه إذا كان التحليل مبنياً على صورة منخفضة الدقة أو جزء مقطوع من المخطط.

2. **Tag Decoding (ISA-5.1) / فك رموز الأجهزة**:
   - **الحرف الأول (المتغير المقاس)**: `P` (ضغط)، `T` (حرارة)، `F` (تدفق)، `L` (مستوى)، `A` (تحليل/غاز)، `V` (اهتزاز)، `Z` (موضع)، `S` (سرعة)، `X` (غير مصنف).
   - **الحروف اللاحقة (الوظيفة)**: `T` (Transmitter)، `I` (Indicator)، `C` (Controller)، `V` (Valve)، `S` (Switch)، `E` (Element/Sensor)، `Y` (Relay/Converter/Solenoid)، `A` (Alarm)، `H/L` (High/Low)، `HH/LL` (High-High / Low-Low Trip).
   - ميّز نوع التركيب: دائرة بسيطة (`Field Mounted`)، دائرة بخط أفقي واحد (`Control Room / Panel`)، مربع داخل دائرة (`DCS / Shared Display`)، معيّن (`PLC / SIS / Interlock`).

3. **Signal Line Identification / تحديد أنواع الإشارات**:
   - خط متقطع (`- - -`): إشارة كهربائية (`4–20 mA / Digital`).
   - خط بخطين مائلين (`//`): إشارة هوائية (`Pneumatic 0.2–1 bar / 3–15 psi`).
   - خط بدوائر (`o-o-o`): وصلة بيانات/اتصال (`Software / Data Link / DCS`).
   - خط بحرف `X`: إشارة هيدروليكية أو شعرية (`Capillary`).

4. **Loop Tracing & Control Philosophy / تتبع الحلقات وفلسفة التحكم**:
   لكل حلقة (`Loop Number`):
   - **Sensor / Transmitter** → **DCS / PLC / Controller** → **Final Control Element (`FCV/PCV/LCV/TCV/SDV/BDV`)**.
   - وضّح وضع الأمان للصمام عند فقدان الهواء أو الإشارة: **`FC` (Fail Closed)**، **`FO` (Fail Open)**، **`FL` (Fail Last)**.
   - استخرج شروط الـ `Interlock` / `ESD` / `PSV` (`Set Pressure`) واتجاه الجريان.

5. **Engineering & Safety Review / مراجعة الجودة والسلامة**:
   تحقق من وجود أي ملاحظات مثل:
   - غياب صمامات العزل (`Isolation / Bypass`) لصمامات التحكم أو أجهزة القياس.
   - عدم تطابق أرقام الخطوط (`Line Spec Breaks`) أو غياب `Vent / Drain`.
   - وضوح `Fail Action` وحدود الإنذار (`HH / H / L / LL`).

## Output Format / قالب التقرير التحليلي

| Tag ID | Function / الوظيفة | Mounting / الموقع | Signal Type | Connected To / Loop | Fail Action / Safety Note |
| :--- | :--- | :--- | :--- | :--- | :--- |
| | | | | | |

## Validation Check / التحقق النهائي
- هل تم تمييز الأجهزة التابعة لنظام التحكم الأساسي (`BPCS/DCS`) عن أجهزة السلامة (`SIS/ESD/PSV`)؟
- هل طوبق كل رمز غير واضح أو دقة صورة منخفضة بملاحظة تحقق على النسخة الأصلية (`Native CAD / PDF`)؟
