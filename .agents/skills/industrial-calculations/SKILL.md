---
name: industrial-calculations
description: >-
  Performs verified engineering and instrumentation calculations: 4–20 mA linear
  and square-root scaling, DP flow/level hydrostatic pressure, RTD Pt100,
  calibration error (% span), loop resistance, control valve Cv/Kv sizing
  basics, unit conversions, and reliability KPIs (MTBF/MTTR). Use when the user
  asks for instrumentation math or formula checks in Arabic or French.
---

# Industrial Calculations | الحسابات الصناعية | Calculs industriels

إجراء والتحقق من الحسابات الهندسية الدقيقة لمجال القياس والتحكم (متاح للجميع، مع أولوية لمهندسي وفنيي **Sonatrach**).

## Languages / اللغات
- أجب بلغة المستخدم (**العربية** أو **الفرنسية**) واعرض المعادلة، التعويض العددي بالوحدات، ثم النتيجة النهائية بوضوح.

## Executable Helper / سكريبت الحساب والتحقق
لتفادي الأخطاء الحسابية، استخدم السكريبت [inst_calc.py](./scripts/inst_calc.py) عبر `python3` للتحقق من النتائج عندما تتوفر بيئة التنفيذ:
- تحويل الإشارة `4–20 mA` الخطّي: `python3 .agents/skills/industrial-calculations/scripts/inst_calc.py scale --lrv 0 --urv 100 --ma 12`
- القيمة العكسية (من القيمة الفيزيائية إلى `mA`): `python3 .agents/skills/industrial-calculations/scripts/inst_calc.py pv-to-ma --lrv 0 --urv 100 --pv 50`
- حساب خطأ المعايرة (`% Span`): `python3 .agents/skills/industrial-calculations/scripts/inst_calc.py error --lrv 0 --urv 100 --expected 12 --measured 12.08`
- حساب تدفق الضغط التفاضلي (الجذر التربيعي): `python3 .agents/skills/industrial-calculations/scripts/inst_calc.py dp-flow --qmax 500 --dp 25 --dpmax 100`
- تحويل الضغط التفاضلي إلى مستوى (هيدروستاتيكي): `python3 .agents/skills/industrial-calculations/scripts/inst_calc.py level-dp --dp-mbar 196.13 --density 1000`
- مقاومة RTD **Pt100** (معادلة `Callendar–Van Dusen`, `T ≥ 0 °C`): `python3 .agents/skills/industrial-calculations/scripts/inst_calc.py pt100 --temp 100`
- أقصى مقاومة مسموحة للحلقة (`4–20 mA`): `python3 .agents/skills/industrial-calculations/scripts/inst_calc.py loop-max-r --vsupply 24 --vmin 12`

## Core Formulas / المعادلات المرجعية الأساسية

1. **Linear 4–20 mA Scaling**:
   - `PV = LRV + ((I - 4) / 16) × (URV - LRV)`
   - `I (mA) = 4 + 16 × ((PV - LRV) / (URV - LRV))`
2. **DP Flow (Square Root Extraction)**:
   - `Q = Q_max × sqrt(DP / DP_max)`
   - `I (mA) = 4 + 16 × sqrt(DP / DP_max)`
3. **Hydrostatic Level (DP Transmitter)**:
   - `ΔP (Pa) = ρ × g × h`  (`g = 9.80665 m/s²`)
   - `h (m) = ΔP (Pa) / (ρ × 9.80665)` (مع إضافة/طرح `Suppression/Elevation` عند وجود `Wet Leg` أو إزاحة).
4. **Loop Resistance Check (4–20 mA + HART)**:
   - `R_max (Ω) = (V_supply - V_min_tx) / 0.020` (مع مراعاة وجود `250 Ω` كحد أدنى لاتصال **HART**).
5. **Calibration Error (% Span)**:
   - `Error (%) = ((Measured_mA - Expected_mA) / 16) × 100`

## Important Precautions / ضوابط الدقة والسلامة
- **تحقق دائماً من الوحدات** قبل الحساب (`bar` vs `barg` vs `bara`, `kPa`, `mbar`, `psi`, `°C` vs `K`, `Nm³/h` vs `m³/h`).
- بالنسبة لتحجيم صمامات التحكم (`Cv / Kv`، `IEC 60534`)، أو حساب فتحات الخنق (`Orifice ISO 5167`)، أو `PSV` (`API 520/521`)، اذكر أن النتائج الأولية يجب التحقق منها ببرامج التصميم المعتمدة ومعاملات المائع الفعلية (`Choked flow`, `Flashing`, `Cavitation`, `Z-factor`).

## Validation Check / التحقق النهائي
- هل تحقّقت من تجانس الوحدات وإجراء اختبار منطقي للحدود (`0% = 4 mA`, `100% = 20 mA`)؟
- هل استُخدم [inst_calc.py](./scripts/inst_calc.py) (عند الإمكان) لتأكيد دقة الحساب؟
