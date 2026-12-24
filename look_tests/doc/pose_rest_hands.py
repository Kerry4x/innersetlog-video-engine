# Pose David's 3 resting-hand moods (proud, tired, ashamed) using the real rigged hand skeleton (hm.py, L96).
# Produces:
#   look_tests/doc/rest_proud.json   (palm flat on wooden armrest, fingers lightly gripping front/outer wood)
#   look_tests/doc/rest_tired.json   (wrist/heel heavy on wood, limp parted fingers hanging over the front edge)
#   look_tests/doc/rest_ashamed.json (open unclenched palm turned softly upward, natural anatomical cascade)
# and exports Loop-subdivided + 3.1 mm clay-inflated meshes to look_tests/cache/rest_<mood>.json for 6-side inspection.
import sys, os, json, time
DOC_DIR = os.path.dirname(os.path.abspath(__file__))
HAND_DIR = os.path.abspath(os.path.join(DOC_DIR, '../tools/hand'))
CACHE_DIR = os.path.abspath(os.path.join(DOC_DIR, '../cache'))
os.makedirs(CACHE_DIR, exist_ok=True)
sys.path.insert(0, HAND_DIR)

import numpy as np
from scipy.optimize import minimize
from hm import *
from export import out as export_mesh

INF = 0.0031  # clay inflation radius (same as kit/phone_hand.js)
dom = np.array([NM[i] for i in WD.argmax(1)])
TIP = {f: np.where(np.isin(dom, [CH[f][-1], CH[f][-2]]))[0] for f in F}
PALM_IDX = np.where(np.isin(dom, [CH[f][0] for f in F[1:]] + ['wrist']))[0]
HEEL_IDX = np.where(np.isin(dom, ['wrist', 'thumb-metacarpal', 'pinky-finger-metacarpal']))[0]


def box_sdf(p, lo, hi):
    """Signed distance to axis-aligned box [lo, hi] (negative inside, positive outside)."""
    c = 0.5 * (lo + hi)
    h = 0.5 * (hi - lo)
    d = np.abs(p - c) - h
    return np.linalg.norm(np.maximum(d, 0.0), axis=-1) + np.minimum(d.max(-1), 0.0)


# Wooden armrest bar: width 11 cm in Z [-0.055, +0.055], height 8 cm in Y [-0.08, 0.0], length along X
PROUD_LO = np.array([-0.19, -0.08, -0.055])
PROUD_HI = np.array([+0.15,  0.00, +0.055])

# Armrest ending at front edge X = -0.035 so tired hand's wrist/heel rest on wood and fingers droop over the front edge!
TIRED_LO = np.array([-0.035, -0.08, -0.055])
TIRED_HI = np.array([+0.18,   0.00, +0.055])


def finger_sep_cost(A, min_tip=0.0235, min_dip=0.0215):
    c = 0.0
    for a, b in zip(F[1:-1], F[2:]):
        c += 3e4 * max(min_tip - np.linalg.norm(A[CH[a][-1]] - A[CH[b][-1]]), 0.0) ** 2
        c += 2e4 * max(min_dip - np.linalg.norm(A[CH[a][-2]] - A[CH[b][-2]]), 0.0) ** 2
    # Keep thumb clear of index finger
    c += 2e4 * max(0.030 - np.linalg.norm(A['thumb-tip'] - A['index-finger-tip']), 0.0) ** 2
    c += 2e4 * max(0.026 - np.linalg.norm(A['thumb-phalanx-distal'] - A['index-finger-phalanx-proximal']), 0.0) ** 2
    return c


def joint_limits_cost(q, mcp_lo=0.0, mcp_hi=1.35, pip_lo=0.05, pip_hi=1.50):
    c = 0.0
    th = np.array(q[6:11])
    lo = np.array([-0.40, -0.45, -0.50, -0.15, -0.10])
    hi = np.array([ 0.65,  0.65,  0.55,  0.70,  0.80])
    c += 8.0 * np.sum(np.maximum(lo - th, 0.0) ** 2 + np.maximum(th - hi, 0.0) ** 2)
    for i in range(4):
        s, a, bb = q[11 + 3 * i : 14 + 3 * i]
        c += 8.0 * (
            max(abs(s) - 0.22, 0.0) ** 2
            + max(mcp_lo - a, 0.0) ** 2 + max(a - mcp_hi, 0.0) ** 2
            + max(pip_lo - bb, 0.0) ** 2 + max(bb - pip_hi, 0.0) ** 2
        )
    return c


def cost_proud(q):
    """Proud king: palm heavy & flat on top of the wooden armrest (Y=0), fingers gently arched and gripping the wood."""
    X, A, _ = pose(q)
    d = box_sdf(X, PROUD_LO, PROUD_HI) - INF
    # Hard non-penetration into wood
    c = np.sum(np.minimum(d, 0.0) ** 2) * 8e4
    # Keep palm heel & wrist resting squarely on top of the wood (gap < 0.5 mm)
    c += 2e5 * max(d[HEEL_IDX].min() - 0.0005, 0.0) ** 2
    c += 8e4 * max(d[PALM_IDX].min() - 0.0005, 0.0) ** 2
    # All 4 fingertips & thumb pad touch the top surface of the wood with real weight!
    for f in F:
        c += 3e5 * max(d[TIP[f]].min() - 0.0005, 0.0) ** 2
        t = A[CH[f][-1]]
        # Keep fingertips on top of the armrest (not hanging off the sides)
        c += 1e4 * max(abs(t[2]) - 0.048, 0.0) ** 2
    # Gentle proud arch in the knuckles (not dead-flat plank, not clenched fist)
    for i, target_mcp in enumerate([0.24, 0.28, 0.34, 0.40]):
        c += 1.2 * (q[12 + 3 * i] - target_mcp) ** 2
    for i, target_pip in enumerate([0.48, 0.52, 0.58, 0.64]):
        c += 1.2 * (q[13 + 3 * i] - target_pip) ** 2
    # Natural thumb resting inward on the wood
    c += 2.0 * (q[6] - 0.15) ** 2 + 2.0 * (q[7] - 0.28) ** 2 + 1.5 * (q[9] - 0.20) ** 2 + 1.5 * (q[10] - 0.25) ** 2
    # Keep wrist centered on armrest X ~ +0.07, Z ~ 0, palm-down orientation rx ~ +pi/2
    w = A['wrist']
    c += 4e3 * ((w[0] - 0.07) ** 2 + (w[2] - 0.0) ** 2)
    c += 15.0 * ((q[3] - 0.0) ** 2 + (q[4] - 0.0) ** 2 + (q[5] - np.pi / 2) ** 2)
    c += finger_sep_cost(A, min_tip=0.0245, min_dip=0.0225)
    c += joint_limits_cost(q, mcp_lo=0.05, mcp_hi=0.85, pip_lo=0.20, pip_hi=1.05)
    return c


def cost_tired(q):
    """Tired king: wrist & palm heel rest heavily on the wooden armrest while limp, relaxed fingers droop over the front edge (X < -0.035)."""
    X, A, _ = pose(q)
    d = box_sdf(X, TIRED_LO, TIRED_HI) - INF
    # Hard non-penetration into the armrest & its front edge
    c = np.sum(np.minimum(d, 0.0) ** 2) * 8e4
    # Wrist & palm heel rest heavily ON the flat top of the armrest (Y=0)
    c += 2.5e5 * max(d[HEEL_IDX].min() - 0.0005, 0.0) ** 2
    # Wrist behind edge at X ~ +0.06, centered on armrest
    w = A['wrist']
    c += 4e3 * ((w[0] - 0.065) ** 2 + (w[2] - 0.0) ** 2)
    # Knuckles sit right past the front edge (X ~ -0.045), and fingertips hang DOWN below Y = -0.045!
    m_mcp = A['middle-finger-phalanx-proximal']
    c += 6e3 * ((m_mcp[0] + 0.042) ** 2 + max(m_mcp[1] - 0.022, 0.0) ** 2)
    for f, target_y in [('index-finger', -0.058), ('middle-finger', -0.066), ('ring-finger', -0.062), ('pinky-finger', -0.050)]:
        t = A[CH[f][-1]]
        c += 1.2e4 * (max(t[1] - target_y, 0.0) ** 2 + max(t[0] + 0.045, 0.0) ** 2)
    # Thumb hangs softly down beside the edge
    th_tip = A['thumb-tip']
    c += 8e3 * (max(th_tip[1] + 0.018, 0.0) ** 2 + (th_tip[2] - 0.058) ** 2)
    # Gravity-drooped wrist tilt (yaw ~ +0.42 rad tips hand downward over front edge!)
    c += 12.0 * ((q[3] - 0.44) ** 2 + (q[4] - 0.0) ** 2 + (q[5] - np.pi / 2) ** 2)
    # Relaxed, loosely parted droop curl (not stiff straight, not clenched!)
    for i, (tm, tp) in enumerate([(0.32, 0.34), (0.38, 0.40), (0.44, 0.46), (0.50, 0.52)]):
        c += 1.5 * ((q[12 + 3 * i] - tm) ** 2 + (q[13 + 3 * i] - tp) ** 2)
    c += finger_sep_cost(A, min_tip=0.0255, min_dip=0.0230)
    c += joint_limits_cost(q, mcp_lo=0.10, mcp_hi=0.85, pip_lo=0.15, pip_hi=0.85)
    return c


def cost_ashamed(q):
    """Ashamed king: open, unclenched palm turned softly upward (supinated), natural anatomical finger cascade, relaxed curved thumb."""
    X, A, _ = pose(q)
    # Center the hand near origin with palm facing UP (+Y) and gently angled slightly inward
    w = A['wrist']
    c = 2e3 * ((w[0] - 0.07) ** 2 + (w[1] - 0.0) ** 2 + (w[2] - 0.0) ** 2)
    c += 20.0 * ((q[3] + 0.08) ** 2 + (q[4] - 0.0) ** 2 + (q[5] + np.pi / 2) ** 2)
    # Natural relaxed human open-hand cascade: index least curled -> pinky most curled!
    for i, (ts, tm, tp) in enumerate([
        (-0.07, 0.22, 0.30),
        (-0.01, 0.30, 0.40),
        (+0.03, 0.38, 0.50),
        (+0.08, 0.48, 0.60),
    ]):
        c += 6.0 * (q[11 + 3 * i] - ts) ** 2 + 8.0 * (q[12 + 3 * i] - tm) ** 2 + 8.0 * (q[13 + 3 * i] - tp) ** 2
    # Relaxed, naturally curved thumb resting gently alongside the open palm (NEVER a stiff stick!)
    th_target = np.array([0.22, 0.18, 0.12, 0.22, 0.28])
    c += 10.0 * np.sum((np.array(q[6:11]) - th_target) ** 2)
    c += finger_sep_cost(A, min_tip=0.0250, min_dip=0.0225)
    c += joint_limits_cost(q, mcp_lo=0.10, mcp_hi=0.75, pip_lo=0.15, pip_hi=0.85)
    return c


def solve(name, cost_fn, q_init, prop_bounds=None, secs=14):
    best = None
    t0 = time.time()
    k = 0
    np.random.seed(42)
    while time.time() - t0 < secs or k < 8:
        noise = np.zeros_like(q_init) if k == 0 else np.concatenate([
            0.008 * np.random.randn(3),
            0.08 * np.random.randn(len(q_init) - 3),
        ])
        r = minimize(cost_fn, q_init + noise, method='L-BFGS-B', options=dict(maxiter=120))
        k += 1
        if best is None or r.fun < best[0]:
            best = (r.fun, r.x)
    r = minimize(cost_fn, best[1], method='L-BFGS-B', options=dict(maxiter=150))
    X, A, _ = pose(r.x)
    pen = 0.0
    if prop_bounds is not None:
        d = box_sdf(X, prop_bounds[0], prop_bounds[1]) - INF
        pen = float(-min(d.min(), 0.0) * 1000.0)
    print(f'[{name}] runs={k} cost={r.fun:.4f} deepest_pen_mm={pen:.2f}')
    print('   wrist:', (A['wrist'] * 100).round(2), 'tips(cm):', {f.split('-')[0]: (A[CH[f][-1]] * 100).round(2).tolist() for f in F})
    json_path = os.path.join(DOC_DIR, f'rest_{name}.json')
    json.dump(dict(name=name, cost=float(r.fun), pen_mm=pen, q=r.x.tolist()), open(json_path, 'w'), indent=2)
    cache_path = os.path.join(CACHE_DIR, f'rest_{name}.json')
    nv, nt = export_mesh(r.x, cache_path, inf=INF, levels=1)
    print(f'   exported {cache_path} ({nv} verts, {nt} tris)')


if __name__ == '__main__':
    q_proud0 = np.array([
        0.00, 0.025, 0.00,  0.00, 0.0, np.pi / 2,
        0.15, 0.28, 0.0, 0.20, 0.25,
        -0.06, 0.24, 0.48,  -0.01, 0.28, 0.52,  0.03, 0.34, 0.58,  0.08, 0.40, 0.64,
    ])
    q_tired0 = np.array([
        -0.01, 0.015, 0.00,  0.44, 0.0, np.pi / 2,
        0.05, 0.35, -0.10, 0.15, 0.22,
        -0.08, 0.32, 0.34,  -0.02, 0.38, 0.40,  0.03, 0.44, 0.46,  0.09, 0.50, 0.52,
    ])
    q_ashamed0 = np.array([
        0.00, 0.00, 0.00,  -0.08, 0.0, -np.pi / 2,
        0.22, 0.18, 0.12, 0.22, 0.28,
        -0.07, 0.22, 0.30,  -0.01, 0.30, 0.40,  0.03, 0.38, 0.50,  0.08, 0.48, 0.60,
    ])
    solve('proud', cost_proud, q_proud0, (PROUD_LO, PROUD_HI), secs=10)
    solve('tired', cost_tired, q_tired0, (TIRED_LO, TIRED_HI), secs=10)
    solve('ashamed', cost_ashamed, q_ashamed0, None, secs=6)
