"""Normalize the supplied Sapphire IQ CSV without publishing customer identifiers."""
import csv, json, sys, statistics
from pathlib import Path
from datetime import datetime
from collections import defaultdict
from decimal import Decimal
root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]) if len(sys.argv)>1 else root/'source.csv'
dest=root/'data'
dest.mkdir(exist_ok=True)
fields=['Order Date','Category','Sub Category','Region','City','State','Sales','Profit','Discount']
records=[]; ids=set(); invalid=[]; duplicate=0
with source.open(encoding='utf-8-sig',newline='') as f:
    for line,row in enumerate(csv.DictReader(f),2):
        try:
            assert all(row.get(k,'').strip() for k in fields+['Order ID']), 'missing required field'
            ident=row['Order ID'].strip()
            if ident in ids:
                duplicate+=1
                raise ValueError('duplicate order ID')
            date=datetime.strptime(row['Order Date'].strip().replace('-','/'),'%m/%d/%Y').date().isoformat()
            vals=[Decimal(row[k]) for k in ['Sales','Profit','Discount']]
            assert all(v.is_finite() for v in vals) and vals[0]>0 and 0<=vals[2]<=1, 'invalid numeric value'
            ids.add(ident)
            records.append([date,*[row[k].strip() for k in fields[1:6]],*map(float,vals)])
        except (ValueError,KeyError,AssertionError,ArithmeticError) as e:
            invalid.append({'line':line,'reason':str(e)})
if invalid:
    raise SystemExit(f'{len(invalid)} invalid rows: {invalid[:5]} (no output written)')
with (dest/'cleaned_sales.csv').open('w',encoding='utf-8',newline='') as f:
    w=csv.writer(f);w.writerow(fields);w.writerows(records)
# Dictionary encoding keeps the offline dashboard payload compact.
dims=[sorted(set(r[i] for r in records)) for i in range(1,6)]
maps=[{v:i for i,v in enumerate(d)} for d in dims]
packed=[[r[0],*[maps[i][r[i+1]] for i in range(5)],round(r[6]*100),round(r[7]*100),round(r[8]*10000)] for r in records]
(dest/'sales-data.js').write_text('window.SUPERMART_DATA='+json.dumps({'dimensions':dims,'rows':packed},separators=(',',':'))+';\n',encoding='utf-8')
total=sum(Decimal(str(r[6])) for r in records); profit=sum(Decimal(str(r[7])) for r in records)
def group(i):
    out=defaultdict(lambda:[0,0,0])
    for r in records:
        k=r[i] if isinstance(i,int) else i(r)
        g=out[k];g[0]+=r[6];g[1]+=r[7];g[2]+=1
    return {k:{'sales':round(v[0],2),'profit':round(v[1],2),'orders':v[2],'margin':round(v[1]/v[0],6)} for k,v in sorted(out.items(),key=lambda x:-x[1][0])}
summary={'records':len(records),'unique_order_ids':len(ids),'rejected_rows':len(invalid),'duplicate_ids':duplicate,'sales':float(total),'profit':float(profit),'margin':float(profit/total),'average_discount':statistics.mean(r[8] for r in records),'discount_profit_pearson':statistics.correlation([r[8] for r in records],[r[7] for r in records]),'date_min':min(r[0] for r in records),'date_max':max(r[0] for r in records),'groups':{k:group(i) for k,i in [('year',lambda r:r[0][:4]),('month',lambda r:r[0][:7]),('category',1),('subcategory',2),('region',3),('city',4),('state',5)]}}
(dest/'validation.json').write_text(json.dumps(summary,indent=2)+'\n',encoding='utf-8')
print({k:v for k,v in summary.items() if k!='groups'})
for k,g in summary['groups'].items():
    print(k, list(g.items())[:2])
