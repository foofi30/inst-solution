---
name: plc-dcs-scada-assistance
description: >-
  Assists with PLC, DCS, and SCADA programming, diagnostics, I/O mapping,
  industrial networks (Modbus, Profibus/Profinet, OPC-UA, Ethernet/IP, HART),
  PID tuning, and ESD/SIS safety logic. Use when the user asks for automation
  control logic, SCADA/HMI tags, DCS loops, or communication troubleshooting in
  Arabic or French.
---

# PLC / DCS / SCADA Assistance | مساعدة أنظمة التحكم والأتمتة | Assistance PLC / DCS / SCADA

دعم تقني شامل لأنظمة التحكم الآلي الصناعي (**PLC**, **DCS**, **SCADA/HMI**, **ESD/SIS**) بما يتوافق مع بيئات النفط والغاز والطاقة (مع أولوية لفرق **Sonatrach** ومفتوح مجاناً للجميع).

## Languages / اللغات
- أجب بلغة المستخدم (**العربية** أو **الفرنسية**) مع الحفاظ على مصطلحات الأتمتة ولغات البرمجة `IEC 61131-3` (`LD`, `FBD`, `ST`, `SFC`, `IL`).

## Safety Rules / قواعد السلامة الحرجة
- **لا تقترح أبداً** تعديلاً أو `Force / Override` مباشراً على منطق السلامة (`SIS / ESD / F&G`) أثناء التشغيل الحي دون إجراءات **MOC (Management of Change)** وتصريح عمل رسمي وموافقة هندسة العمليات وHSE.
- عند تقديم كود تحكم، نبّه بوضوح إلى ضرورة اختباره أولاً في بيئة محاكاة (`Simulation / FAT / SAT`).

## Supported Scopes & Workflows / المجالات وخطوات العمل

1. **Identify Platform & Architecture / تحديد المنصة**:
   - PLC / Safety PLC: Siemens (`S7-1200/1500`, `TIA Portal`, `S7-400H`), Schneider (`Modicon M340/M580`, `Control Expert / EcoStruxure`), Allen-Bradley (`ControlLogix`), Triconex, HIMA.
   - DCS / SCADA: Honeywell (`Experion PKS`), Yokogawa (`CENTUM VP`), Emerson (`DeltaV`), ABB (`800xA`), WinCC, Wonderware/AVEVA, Ignition.
   - إذا لم يذكر المستخدم المنصة، اطلبها أو قدّم منطقاً عاماً متوافقاً مع **IEC 61131-3**.

2. **Control Logic Development / تطوير منطق التحكم**:
   - حدّد بدقة: **Inputs (AI/DI)**، **Outputs (AO/DO)**، **Setpoints & Interlocks**، **Fail-Safe States (NO/NC)**، وحالة فقدان الإشارة (`Wire Break < 3.6 mA` أو `Over-range > 20.5 mA`).
   - أضف تعليقات واضحة (بالعربية أو الفرنسية أو الإنجليزية التقنية) لكل شبكة/بلوك مع أسماء إشارات معيارية (`Tag Naming`).

3. **PID Loop Analysis & Tuning / تحليل وضبط حلقات PID**:
   - حدّد نوع الحلقة (`Direct` أو `Reverse Acting`)، نمط التحكم (`Auto / Manual / Cascade`)، حدود المخرجات (`Clamp 0–100%`)، ومعاملات `Kp / Ti / Td`.
   - شخّص التذبذب (`Oscillation`)، البطء، أو التشبع (`Windup`) واقترح تعديلات تدريجية آمنة مع مراقبة الاستجابة الزمنية.

4. **Industrial Communication / الشبكات والبروتوكولات**:
   - تحقق من الإعدادات الأساسية:
     - **Modbus RTU/TCP**: `Slave ID`, `Baud rate`, `Parity`, `Stop bits`, `Register Address (0-based vs 1-based)`, `Byte/Word order (Endianness)`.
     - **Profibus DP / Profinet / Ethernet/IP**: `GSD/GSDML`, `IP/Subnet`, `Termination resistors`, `Device Name`.
     - **OPC-UA / HART**: `Endpoint`, `Security Policy`, `Certificates`, `Polling rate`, `Loop resistance (≥ 250 Ω لـ HART)`.

5. **Alarm Management & HMI / إدارة الإنذارات والواجهات**:
   - طبّق مبادئ **ISA-18.2 / EEMUA 191**: تحديد أولوية الإنذار (`Critical / High / Medium / Low`)، `Deadband`، و`On-delay` لمنع فيضان الإنذارات (`Alarm Flooding`).

## Output Checklist / التحقق النهائي
- هل تم تحديد المنصة/المعيار، وجدول I/O كامل، وشروط `Interlock` و`Fail-Safe`؟
- هل الكود/المنطق يعالج أعطال الإشارة (`Bad Quality / Fault`)؟
- هل ذُكرت خطوة الاختبار المخبري (`Simulation / FAT / SAT`) وتحذير السلامة لـ `ESD/SIS`؟
