#!/usr/bin/env python3
# tools/gate_summary.py OUTDIR : one block per shot with every non-passing check
import json, sys, glob, os
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*', 'gate_report.json')), key=lambda p: int(p.split(os.sep)[-2])):
    r = json.load(open(f)); k = f.split(os.sep)[-2]; bad = []
    for cid, s in r['summary'].items():
        if s.get('status') in ('FAIL', 'warn'):
            for x in s.get('failures', [])[:4]:
                bad.append(f"   {cid} {s['status']} {x['key'][:80]} = {x['worst']}{x.get('unit','')} (limit {x.get('limit')}) t={x['frames'][:5]}")
    print(f"shot {k}: {'PASS' if r['pass'] else 'FAIL'} ({r['samples']} frames)" + (' PAGE ERRORS ' + str(r['pageErrors']) if r['pageErrors'] else ''))
    print('\n'.join(bad))
