---
name: industrial-troubleshooting
description: >-
  Structured fault diagnostics and root cause analysis (RCA / 5 Whys / Fishbone)
  for instrumentation loops, 4–20 mA signals, transmitters, control valves,
  power supplies, PLC/DCS I/O, and gas detectors. Use when the user reports an
  industrial fault, bad reading, alarm, or erratic loop behavior in Arabic or
  French.
---

# Industrial Troubleshooting | تشخيص الأعطال الصناعية | Dépannage et diagnostic industriel

منهجية سريعة ومنظمة لتشخيص أعطال أجهزة القياس وحلقات التحكم (**RCA**، عزل العطل، وإرجاع التشغيل بأمان) مع أولوية لبيئة **Sonatrach** ومجاني للجميع.

## Languages / اللغات
- أجب بلغة المستخدم (**العربية** أو **الفرنسية**) مع إبقاء المصطلحات التقنية الواضحة (`4–20 mA`, `Open Loop`, `Short Circuit`, `Ground Fault`, `Drift`, `Hunting`, `Stiction`, `RCA`).

## Golden Safety Rules / قواعد السلامة قبل الفحص
- تأكد من **PTW** وملاءمة أجهزة القياس لبيئة **ATEX** (`Intrinsically Safe / Ex ia` multimeter).
- لا تفصل إشارة متصلة بـ **ESD / Trip** دون **Bypass** معتمد ومبلغ عنه لغرفة التحكم.

## Diagnostic Workflow / خطوات التشخيص المنهجية

1. **Gather Symptoms & Context / جمع الأعراض والسياق**:
   - متى ظهر العطل؟ هل هو مفاجئ أم تدريجي؟
   - هل هو ثابت (`Frozen`)، متذبذب (`Erratic / Hunting`)، مرتفع جداً (`> 20.5 mA`)، منخفض جداً (`< 3.6 mA` أو `0 mA`)، أم منحرف (`Drift`)؟
   - هل تأثرت إشارات أخرى في نفس البطاقة (`I/O Card`) أو الخزانة (`Marshalling Cabinet`) أو مصدر الطاقة (`24 VDC`)؟

2. **Divide-and-Conquer Loop Isolation / عزل الحلقة بالقياس المرحلي**:
   تحقّق بالترتيب من **الحقل (Field)** حتى **النظام (DCS/PLC)**:
   - **Process Side (العملية)**: انسداد `Impulse line`، تجمد، بخار/فقاعات، `Manifold` مغلق أو `Equalizing valve` مفتوح.
   - **Sensor / Transmitter (الحساس والمرسل)**: حالة الشاشة، كود الخطأ عبر `HART`، جهد التغذية عند أطراف الجهاز (عادة `12–30 VDC` / قياسي `24 VDC`).
   - **Wiring & Loop (الأسلاك)**: قِس التيار بالتوالي أو عبر مقاومة `250 Ω`، افحص المقاومة الأرضية (`Ground Fault`)، الرطوبة في `Junction Box`، وتأريض الدرع (`Shield` من طرف واحد).
   - **Marshalling & I/O Card (الخزانة والبطاقة)**: فحص الفيوز (`Fuse`)، `Barrier / Isolator (IS)`، `Terminal blocks`، وحالة القناة في `DCS/PLC` (`Bad Quality / Forced / Scaling mismatch`).

3. **Quick Symptom Lookup / جدول الأعراض الشائعة**:
   - **0 mA**: فقدان تغذية `24 VDC`، فيوز محترق، سلك مقطوع (`Open Circuit`)، أو قطبية معكوسة.
   - **< 3.6 mA (e.g., 3.2 mA)**: عطل حساس/مرسل (`NAMUR NE43 Low Fault`) أو قصر جزئي/ضبط خطأ.
   - **> 20.5 mA (e.g., 21.5–22 mA)**: تشبّع (`Over-range`)، `NAMUR NE43 High Fault`، أو قصر دائرة في الأسلاك.
   - **قيمة ثابتة لا تتغير**: خط نبض مسدود، `Simulation/Force` مفعل، أو عطل `A/D` في المرسل/البطاقة.
   - **قراءة متذبذبة (Noise/Hunting)**: تداخل كهرومغناطيسي (`EMI`)، `Shield` غير مؤرّض بشكل صحيح، هواء/اضطراب في العملية، أو `PID` غير مضبوط / `Stiction` في الصمام.

4. **Root Cause Analysis & Preventive Action / السبب الجذري ومنع التكرار**:
   - طبّق **5 Whys** للوصول للسبب الجذري (وليس العرض فقط).
   - اقترح إجراءً تصحيحياً فورياً وإجراءً وقائياً لمنع التكرار، مع ربطه بتذكرة **SAP PM** إذا لزم الأمر.

## Validation Check / التحقق النهائي
- هل تم ترتيب خطوات الفحص من الأقل مخاطرةً والأسرع إلى الأكثر تعقيداً؟
- هل طوبقت القراءة الميدانية (`Local Display / HART`) مع `DCS/SCADA` بعد الإصلاح؟
- هل تم تحديد السبب الجذري وإزالة أي `Bypass` أو `Force`؟
