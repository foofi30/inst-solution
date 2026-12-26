#!/usr/bin/env python3
"""Helper calculations for INST SOLUTION instrumentation workflows."""

import argparse
import math

G = 9.80665


def cmd_scale(args: argparse.Namespace) -> None:
    span = args.urv - args.lrv
    frac = (args.ma - 4.0) / 16.0
    pv = args.lrv + frac * span
    print(f"Percent: {frac * 100:.4f}%")
    print(f"PV: {pv:.6g}")


def cmd_pv_to_ma(args: argparse.Namespace) -> None:
    span = args.urv - args.lrv
    if span == 0:
        raise SystemExit("Error: URV must differ from LRV.")
    frac = (args.pv - args.lrv) / span
    ma = 4.0 + frac * 16.0
    print(f"Percent: {frac * 100:.4f}%")
    print(f"Signal: {ma:.4f} mA")


def cmd_error(args: argparse.Namespace) -> None:
    if args.mode == "ma":
        err_pct = ((args.measured - args.expected) / 16.0) * 100.0
    else:
        span = args.urv - args.lrv
        if span == 0:
            raise SystemExit("Error: URV must differ from LRV.")
        err_pct = ((args.measured - args.expected) / span) * 100.0
    diff = args.measured - args.expected
    print(f"Absolute error: {diff:+.6g}")
    print(f"Error (% Span): {err_pct:+.4f}%")


def cmd_dp_flow(args: argparse.Namespace) -> None:
    if args.dp < 0 or args.dpmax <= 0:
        raise SystemExit("Error: dp must be >= 0 and dpmax > 0.")
    ratio = math.sqrt(args.dp / args.dpmax)
    flow = args.qmax * ratio
    ma = 4.0 + 16.0 * ratio
    print(f"Flow fraction: {ratio * 100:.4f}%")
    print(f"Flow: {flow:.6g}")
    print(f"Signal: {ma:.4f} mA")


def cmd_level_dp(args: argparse.Namespace) -> None:
    if args.density <= 0:
        raise SystemExit("Error: density must be > 0 kg/m3.")
    dp_pa = args.dp_mbar * 100.0
    height_m = dp_pa / (args.density * G)
    print(f"DP: {dp_pa:.2f} Pa")
    print(f"Level: {height_m:.4f} m ({height_m * 1000:.1f} mm)")


def cmd_pt100(args: argparse.Namespace) -> None:
    r0 = 100.0
    a = 3.9083e-3
    b = -5.775e-7
    c = -4.183e-12
    t = args.temp
    if t >= 0:
        r = r0 * (1 + a * t + b * t * t)
    else:
        r = r0 * (1 + a * t + b * t * t + c * (t - 100.0) * (t ** 3))
    print(f"Temperature: {t:.2f} °C")
    print(f"Resistance (IEC 60751): {r:.4f} Ω")


def cmd_loop_max_r(args: argparse.Namespace) -> None:
    r_max = (args.vsupply - args.vmin) / args.imax_a
    print(f"Max loop resistance: {r_max:.2f} Ω")
    if r_max < 250.0:
        print("Warning: < 250 Ω — insufficient headroom for HART communication.")


def main() -> None:
    p = argparse.ArgumentParser(description="INST SOLUTION instrumentation calculator")
    sub = p.add_subparsers(dest="cmd", required=True)

    s = sub.add_parser("scale", help="Convert 4-20 mA to engineering value")
    s.add_argument("--lrv", type=float, required=True)
    s.add_argument("--urv", type=float, required=True)
    s.add_argument("--ma", type=float, required=True)
    s.set_defaults(func=cmd_scale)

    m = sub.add_parser("pv-to-ma", help="Convert engineering value to 4-20 mA")
    m.add_argument("--lrv", type=float, required=True)
    m.add_argument("--urv", type=float, required=True)
    m.add_argument("--pv", type=float, required=True)
    m.set_defaults(func=cmd_pv_to_ma)

    e = sub.add_parser("error", help="Calculate calibration error as % of span")
    e.add_argument("--mode", choices=["ma", "pv"], default="ma")
    e.add_argument("--lrv", type=float, default=0.0)
    e.add_argument("--urv", type=float, default=100.0)
    e.add_argument("--expected", type=float, required=True)
    e.add_argument("--measured", type=float, required=True)
    e.set_defaults(func=cmd_error)

    d = sub.add_parser("dp-flow", help="DP square-root flow calculation")
    d.add_argument("--qmax", type=float, required=True)
    d.add_argument("--dp", type=float, required=True)
    d.add_argument("--dpmax", type=float, required=True)
    d.set_defaults(func=cmd_dp_flow)

    lv = sub.add_parser("level-dp", help="Hydrostatic level from DP (mbar) and density (kg/m3)")
    lv.add_argument("--dp-mbar", type=float, required=True)
    lv.add_argument("--density", type=float, required=True)
    lv.set_defaults(func=cmd_level_dp)

    r = sub.add_parser("pt100", help="Pt100 resistance from temperature (°C, IEC 60751)")
    r.add_argument("--temp", type=float, required=True)
    r.set_defaults(func=cmd_pt100)

    lr = sub.add_parser("loop-max-r", help="Maximum 4-20 mA loop resistance")
    lr.add_argument("--vsupply", type=float, required=True)
    lr.add_argument("--vmin", type=float, required=True)
    lr.add_argument("--imax-a", type=float, default=0.020)
    lr.set_defaults(func=cmd_loop_max_r)

    args = p.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
