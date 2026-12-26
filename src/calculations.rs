use serde::{Deserialize, Serialize};

pub const GRAVITY: f64 = 9.80665;
const PT100_R0: f64 = 100.0;
const PT100_A: f64 = 3.9083e-3;
const PT100_B: f64 = -5.775e-7;
const PT100_C: f64 = -4.183e-12;

#[derive(Debug, Deserialize)]
pub struct ScaleMaRequest {
    pub lrv: f64,
    pub urv: f64,
    pub ma: f64,
}

#[derive(Debug, Serialize)]
pub struct ScaleMaResponse {
    pub percent: f64,
    pub pv: f64,
    pub status: &'static str,
    pub formula: String,
}

#[derive(Debug, Deserialize)]
pub struct PvToMaRequest {
    pub lrv: f64,
    pub urv: f64,
    pub pv: f64,
}

#[derive(Debug, Serialize)]
pub struct PvToMaResponse {
    pub percent: f64,
    pub ma: f64,
    pub status: &'static str,
    pub formula: String,
}

#[derive(Debug, Deserialize)]
pub struct CalibrationErrorRequest {
    pub mode: String, // "ma" | "pv"
    pub lrv: Option<f64>,
    pub urv: Option<f64>,
    pub expected: f64,
    pub measured: f64,
    pub tolerance_pct: Option<f64>,
}

#[derive(Debug, Serialize)]
pub struct CalibrationErrorResponse {
    pub abs_error: f64,
    pub error_pct_span: f64,
    pub within_tolerance: bool,
    pub tolerance_pct: f64,
    pub formula: String,
}

#[derive(Debug, Deserialize)]
pub struct DpFlowRequest {
    pub q_max: f64,
    pub dp: f64,
    pub dp_max: f64,
}

#[derive(Debug, Serialize)]
pub struct DpFlowResponse {
    pub flow_fraction_pct: f64,
    pub flow: f64,
    pub signal_ma: f64,
    pub formula: String,
}

#[derive(Debug, Deserialize)]
pub struct LevelDpRequest {
    pub dp_mbar: f64,
    pub density: f64,
    #[serde(default)]
    pub suppression_mbar: f64,
}

#[derive(Debug, Serialize)]
pub struct LevelDpResponse {
    pub effective_dp_pa: f64,
    pub height_m: f64,
    pub height_mm: f64,
    pub formula: String,
}

#[derive(Debug, Deserialize)]
pub struct Pt100Request {
    pub direction: String, // "t_to_r" | "r_to_t"
    pub value: f64,
}

#[derive(Debug, Serialize)]
pub struct Pt100Response {
    pub temperature_c: f64,
    pub resistance_ohm: f64,
    pub standard: &'static str,
}

#[derive(Debug, Deserialize)]
pub struct LoopResistanceRequest {
    pub v_supply: f64,
    pub v_min_tx: f64,
    pub i_max_ma: Option<f64>,
}

#[derive(Debug, Serialize)]
pub struct LoopResistanceResponse {
    pub r_max_ohm: f64,
    pub hart_compatible: bool,
    pub formula: String,
}

#[derive(Debug, Deserialize)]
pub struct ReliabilityRequest {
    pub operating_hours: f64,
    pub repair_hours: f64,
    pub failures: f64,
}

#[derive(Debug, Serialize)]
pub struct ReliabilityResponse {
    pub mtbf_h: f64,
    pub mttr_h: f64,
    pub availability_pct: f64,
}

fn round_to(val: f64, digits: i32) -> f64 {
    let f = 10_f64.powi(digits);
    (val * f).round() / f
}

fn signal_status(ma: f64) -> &'static str {
    if ma <= 0.05 {
        "open_loop"
    } else if ma < 3.6 {
        "namur_low_fault"
    } else if ma < 3.8 {
        "underrange"
    } else if ma > 20.5 {
        "namur_high_fault"
    } else if ma > 20.2 {
        "overrange"
    } else {
        "normal"
    }
}

pub fn scale_ma_to_pv(req: &ScaleMaRequest) -> Result<ScaleMaResponse, String> {
    let span = req.urv - req.lrv;
    if span == 0.0 || !req.ma.is_finite() || !span.is_finite() {
        return Err("URV must differ from LRV and inputs must be finite.".into());
    }
    let frac = (req.ma - 4.0) / 16.0;
    let pv = req.lrv + frac * span;
    Ok(ScaleMaResponse {
        percent: round_to(frac * 100.0, 4),
        pv: round_to(pv, 4),
        status: signal_status(req.ma),
        formula: format!(
            "PV = {} + (({} - 4) / 16) × ({} - {}) = {}",
            req.lrv,
            req.ma,
            req.urv,
            req.lrv,
            round_to(pv, 4)
        ),
    })
}

pub fn pv_to_ma(req: &PvToMaRequest) -> Result<PvToMaResponse, String> {
    let span = req.urv - req.lrv;
    if span == 0.0 || !req.pv.is_finite() || !span.is_finite() {
        return Err("URV must differ from LRV and inputs must be finite.".into());
    }
    let frac = (req.pv - req.lrv) / span;
    let ma = 4.0 + frac * 16.0;
    Ok(PvToMaResponse {
        percent: round_to(frac * 100.0, 4),
        ma: round_to(ma, 4),
        status: signal_status(ma),
        formula: format!(
            "I = 4 + 16 × (({} - {}) / ({} - {})) = {} mA",
            req.pv,
            req.lrv,
            req.urv,
            req.lrv,
            round_to(ma, 4)
        ),
    })
}

pub fn calibration_error(req: &CalibrationErrorRequest) -> Result<CalibrationErrorResponse, String> {
    let tol = req.tolerance_pct.unwrap_or(0.5).abs();
    let abs_err = req.measured - req.expected;
    let (pct, formula) = if req.mode == "pv" {
        let lrv = req.lrv.unwrap_or(0.0);
        let urv = req.urv.unwrap_or(100.0);
        let span = urv - lrv;
        if span == 0.0 {
            return Err("URV must differ from LRV in PV mode.".into());
        }
        let p = (abs_err / span) * 100.0;
        (
            p,
            format!(
                "Error% = (({} - {}) / {}) × 100 = {}%",
                req.measured,
                req.expected,
                span,
                round_to(p, 4)
            ),
        )
    } else {
        let p = (abs_err / 16.0) * 100.0;
        (
            p,
            format!(
                "Error% = (({} - {}) / 16) × 100 = {}%",
                req.measured,
                req.expected,
                round_to(p, 4)
            ),
        )
    };
    Ok(CalibrationErrorResponse {
        abs_error: round_to(abs_err, 4),
        error_pct_span: round_to(pct, 4),
        within_tolerance: round_to(pct, 4).abs() <= tol,
        tolerance_pct: tol,
        formula,
    })
}

pub fn dp_flow(req: &DpFlowRequest) -> Result<DpFlowResponse, String> {
    if req.dp < 0.0 || req.dp_max <= 0.0 || req.q_max < 0.0 {
        return Err("dp >= 0, dp_max > 0, and q_max >= 0 are required.".into());
    }
    let ratio = (req.dp / req.dp_max).sqrt();
    let flow = req.q_max * ratio;
    let ma = 4.0 + 16.0 * ratio;
    Ok(DpFlowResponse {
        flow_fraction_pct: round_to(ratio * 100.0, 4),
        flow: round_to(flow, 4),
        signal_ma: round_to(ma, 4),
        formula: format!(
            "Q = {} × √({} / {}) = {}",
            req.q_max,
            req.dp,
            req.dp_max,
            round_to(flow, 4)
        ),
    })
}

pub fn level_dp(req: &LevelDpRequest) -> Result<LevelDpResponse, String> {
    if req.density <= 0.0 {
        return Err("Density must be greater than 0 kg/m³.".into());
    }
    let eff_mbar = req.dp_mbar - req.suppression_mbar;
    let eff_pa = eff_mbar * 100.0;
    let h_m = eff_pa / (req.density * GRAVITY);
    Ok(LevelDpResponse {
        effective_dp_pa: round_to(eff_pa, 2),
        height_m: round_to(h_m, 4),
        height_mm: round_to(h_m * 1000.0, 1),
        formula: format!(
            "h = {} Pa / ({} × {}) = {} m",
            round_to(eff_pa, 2),
            req.density,
            GRAVITY,
            round_to(h_m, 4)
        ),
    })
}

fn pt100_r_from_t(t: f64) -> f64 {
    if t >= 0.0 {
        PT100_R0 * (1.0 + PT100_A * t + PT100_B * t * t)
    } else {
        PT100_R0 * (1.0 + PT100_A * t + PT100_B * t * t + PT100_C * (t - 100.0) * t.powi(3))
    }
}

pub fn pt100_convert(req: &Pt100Request) -> Result<Pt100Response, String> {
    if req.direction == "r_to_t" {
        if !(18.5..=391.0).contains(&req.value) {
            return Err("Pt100 resistance must be between 18.5 Ω and 391.0 Ω (-200 to 850 °C).".into());
        }
        // Binary search inversion of Callendar–Van Dusen (monotonic across -200..850 °C)
        let mut lo = -200.0_f64;
        let mut hi = 850.0_f64;
        for _ in 0..80 {
            let mid = 0.5 * (lo + hi);
            if pt100_r_from_t(mid) < req.value {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        let t = 0.5 * (lo + hi);
        Ok(Pt100Response {
            temperature_c: round_to(t, 3),
            resistance_ohm: round_to(req.value, 4),
            standard: "IEC 60751 (Callendar–Van Dusen)",
        })
    } else {
        if !(-200.0..=850.0).contains(&req.value) {
            return Err("Pt100 temperature must be between -200 °C and 850 °C.".into());
        }
        let r = pt100_r_from_t(req.value);
        Ok(Pt100Response {
            temperature_c: round_to(req.value, 3),
            resistance_ohm: round_to(r, 4),
            standard: "IEC 60751 (Callendar–Van Dusen)",
        })
    }
}

pub fn loop_resistance(req: &LoopResistanceRequest) -> Result<LoopResistanceResponse, String> {
    let i_ma = req.i_max_ma.unwrap_or(20.0);
    if i_ma <= 0.0 {
        return Err("I_max must be greater than 0 mA.".into());
    }
    let i_a = i_ma / 1000.0;
    let r_max = (req.v_supply - req.v_min_tx) / i_a;
    Ok(LoopResistanceResponse {
        r_max_ohm: round_to(r_max, 2),
        hart_compatible: r_max >= 250.0,
        formula: format!(
            "R_max = ({} - {}) / {} = {} Ω",
            req.v_supply,
            req.v_min_tx,
            i_a,
            round_to(r_max, 2)
        ),
    })
}

pub fn reliability_kpis(req: &ReliabilityRequest) -> Result<ReliabilityResponse, String> {
    if req.failures <= 0.0 || req.operating_hours < 0.0 || req.repair_hours < 0.0 {
        return Err("Failures must be > 0 and hours must be >= 0.".into());
    }
    let mtbf = req.operating_hours / req.failures;
    let mttr = req.repair_hours / req.failures;
    let avail = if mtbf + mttr > 0.0 {
        (mtbf / (mtbf + mttr)) * 100.0
    } else {
        0.0
    };
    Ok(ReliabilityResponse {
        mtbf_h: round_to(mtbf, 2),
        mttr_h: round_to(mttr, 2),
        availability_pct: round_to(avail, 4),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_scale_and_reverse() {
        let r = scale_ma_to_pv(&ScaleMaRequest {
            lrv: 0.0,
            urv: 100.0,
            ma: 12.0,
        })
        .unwrap();
        assert_eq!(r.pv, 50.0);
        assert_eq!(r.status, "normal");

        let rev = pv_to_ma(&PvToMaRequest {
            lrv: 0.0,
            urv: 100.0,
            pv: 75.0,
        })
        .unwrap();
        assert_eq!(rev.ma, 16.0);
    }

    #[test]
    fn test_dp_flow_and_level() {
        let f = dp_flow(&DpFlowRequest {
            q_max: 500.0,
            dp: 25.0,
            dp_max: 100.0,
        })
        .unwrap();
        assert_eq!(f.flow, 250.0);
        assert_eq!(f.signal_ma, 12.0);

        let lv = level_dp(&LevelDpRequest {
            dp_mbar: 196.133,
            density: 1000.0,
            suppression_mbar: 0.0,
        })
        .unwrap();
        assert!((lv.height_m - 2.0).abs() < 0.001);
    }

    #[test]
    fn test_pt100_roundtrip() {
        let res = pt100_convert(&Pt100Request {
            direction: "t_to_r".into(),
            value: 100.0,
        })
        .unwrap();
        assert!((res.resistance_ohm - 138.5055).abs() < 0.001);

        let back = pt100_convert(&Pt100Request {
            direction: "r_to_t".into(),
            value: 138.5055,
        })
        .unwrap();
        assert!((back.temperature_c - 100.0).abs() < 0.01);
    }

    #[test]
    fn test_loop_r_and_error() {
        let lr = loop_resistance(&LoopResistanceRequest {
            v_supply: 24.0,
            v_min_tx: 12.0,
            i_max_ma: None,
        })
        .unwrap();
        assert_eq!(lr.r_max_ohm, 600.0);
        assert!(lr.hart_compatible);

        let err = calibration_error(&CalibrationErrorRequest {
            mode: "ma".into(),
            lrv: None,
            urv: None,
            expected: 12.0,
            measured: 12.08,
            tolerance_pct: Some(0.5),
        })
        .unwrap();
        assert_eq!(err.error_pct_span, 0.5);
        assert!(err.within_tolerance);
    }
}
