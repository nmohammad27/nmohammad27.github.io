"""Rebuild compact summaries from the full R research kit. No transcript or raw data."""
import csv, json, sys
from pathlib import Path
path = Path(sys.argv[1])
def read(name):
    with (path / (name+'.csv')).open() as f:
        yield from csv.DictReader(f)
def take(row, keys):
    return {k:round(float(row[k]),10) for k in keys.split()}
studies={}
for r in read('03_g_switch'):
    if r['Q'] not in ['Oracle','Near','Far','Train'] or r['G'] not in ['True','Flat','Train','Under']:
        continue
    assert r['states_or_B']=='20000'
    studies.setdefault(r['Q']+r['G'],[]).append(take(r,'n Plug_bias OS_bias T_bias Plug_rmse OS_rmse T_rmse T_sd gap mcse'))
overlap={}
for r in read('04_overlap'):
    if r['Q']=='Near' and r['higher']=='Low':
        assert r['states_or_B']=='20000'
        overlap.setdefault(str(round(100*float(r['target'])))+'-'+r['n'],[]).append(take(r,'g1 g2 T_cover T_rmse ess boundary emptyCell expectedEvents'))
curves={r['mode']:take(r,'eps plug OS T truth') for r in read('08_curve')}
assert len(studies)==16 and len(overlap)==6 and len(curves)==3
out=Path(__file__).with_name('studies.js')
out.write_text('// Generated from simulated aggregate results by prepare.py.\n'+''.join(
    'export const '+name+' = '+json.dumps(obj,indent=2)+';\n' for name,obj in
    [('studies',studies),('overlap',overlap),('curves',curves)]))

# Paired loss diagnostics. Use only the aggregate output of the supplied designs.
def aggregate(filename, fields, key, expected, include=lambda r: True):
    out = {}
    for r in read(filename):
        if not include(r): continue
        assert int(r.get('states_or_B',r.get('B'))) == expected
        k=key(r)
        assert k not in out
        out[k]=take(r,fields)
    return out
risk='OS_mse T_mse Norm_mse Clip_mse gap'
pilot=aggregate('02_enumeration',risk+' boundary',lambda r:r['Q']+r['G']+r['p1']+r['p2'],4356)
paired=aggregate('03_g_switch',risk+' mcse C3 C4 cross square worseQbetterTarget outsideOS',
    lambda r:r['Q']+r['G']+r['n'],20000,lambda r:r['Q'] in ('Near','Far','Oracle','Train') and r['G'] in ('True','Over','Train','Under'))
beta=aggregate('05_continuous',risk+' target mcse boundary ess T_cover OS_cover outsideOS',
    lambda r:r['fit']+r['mechanism']+r['alpha']+r['n'],1500)
noise=aggregate('06_noise','gap contribution rows prob mcse deltaT',lambda r:r['Q']+r['cell']+r['logitNoise']+r['count'],20000)
assert [len(a) for a in (pilot,paired,beta,noise)] == [48,48,48,120]
out.with_name('comparisons.js').write_text('// Simulations and exact enumeration. Rebuild using prepare.py.\n'+''.join(
    'export const '+name+' = {\n'+',\n'.join('  '+json.dumps(k)+': '+json.dumps(v) for k,v in data.items())+'\n};\n'
    for name,data in [('pilot',pilot),('paired',paired),('beta',beta),('noise',noise)]))
