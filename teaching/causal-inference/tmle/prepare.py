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
