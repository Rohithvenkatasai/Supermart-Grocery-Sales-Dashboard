'use strict';
const $=id=>document.getElementById(id), raw=window.SUPERMART_DATA;
const rows=raw.rows.map(r=>[r[0],...raw.dimensions.map((d,i)=>d[r[i+1]]),r[6]/100,r[7]/100,r[8]/10000]);
const nfmt=new Intl.NumberFormat('en-IN',{maximumFractionDigits:2}), fmt=n=>nfmt.format(n), pct=n=>Number.isFinite(n)?(n*100).toFixed(2)+'%':'—';
const compact=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(n>=1e5?0:1)+'k':fmt(n);
const dimensions=[['Year',r=>r[0].slice(0,4)],['Month',r=>r[0].slice(5,7)],['Category',r=>r[1]],['Subcategory',r=>r[2]],['Region',r=>r[3]],['City',r=>r[4]]];
const monthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const colors=['#168367','#83b66f','#d9ab52','#3b8298','#a8c9a4','#cb876e','#658c76'];
const empty='<p class="empty">No matching records.</p>';let current=[];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Cascading filters: each dropdown reflects the rows allowed by earlier filters.
dimensions.forEach(([label],i)=>{
 const wrap=document.createElement('div'), lab=document.createElement('label'), sel=document.createElement('select');
 lab.textContent=label;lab.htmlFor='filter'+i;sel.id=lab.htmlFor;
 wrap.append(lab,sel);$('filterFields').append(wrap);sel.onchange=()=>{syncFilters();render()};
});
function syncFilters(){
 let available=rows, cleared=[];
 dimensions.forEach(([label,fn],i)=>{
  const sel=$('filter'+i), previous=sel.value, values=[...new Set(available.map(fn))].sort();
  sel.replaceChildren(new Option('All',''),...values.map(v=>new Option(i===1?monthNames[+v-1]:v,v)));
  sel.value=values.includes(previous)?previous:'';
  if(previous&&!sel.value)cleared.push(label);
  if(sel.value)available=available.filter(r=>fn(r)===sel.value);
 });
 $('filterStatus').textContent=cleared.length?'Reset incompatible '+cleared.join(', ')+' selection'+(cleared.length===1?'':'s')+'.':'Filters narrow from left to right. Only matching options are shown.';
}
$('reset').onclick=()=>{dimensions.forEach((_,i)=>$('filter'+i).value='');syncFilters();render()};
syncFilters();
function group(data,fn){const m=new Map;for(const r of data){const k=fn(r), g=m.get(k)||{name:k,sales:0,profit:0,discount:0,orders:0};g.sales+=r[6];g.profit+=r[7];g.discount+=r[8];g.orders++;m.set(k,g)}return [...m.values()].sort((a,b)=>b.sales-a.sales)}
function bars(id,groups,metric='sales',double=false){
 const mx=Math.max(1,...groups.map(g=>g[metric]));$(id).innerHTML=groups.map(g=>`<div class="barrow" title="${esc(g.name)} · ${fmt(g.orders)} orders · Profit ${fmt(g.profit)} · Margin ${pct(g.profit/g.sales)}"><span>${esc(g.name)}</span><div class="${double?'double':''}"><div class="track"><div class="fill" style="width:${100*g[metric]/mx}%"></div></div>${double?`<div class="track"><div class="fill gold" style="width:${100*g.profit/mx}%"></div></div>`:''}</div><span class="value">${fmt(g[metric])}</span></div>`).join('')||empty;
}
function table(id,g,risk=false){$(id).innerHTML=g.length?'<table><thead><tr><th>Group</th><th>Sales</th><th>Profit</th><th>Margin</th><th>Orders</th></tr></thead><tbody>'+g.map(v=>`<tr><td>${esc(v.name)}</td><td>${fmt(v.sales)}</td><td>${fmt(v.profit)}</td><td class="${risk?'warn':''}">${pct(v.profit/v.sales)}</td><td>${fmt(v.orders)}</td></tr>`).join('')+'</tbody></table>':`<p class="empty">${risk?'No groups meet the high-sales / low-margin criteria.':'No matching records.'}</p>`}
function mix(g,total){if(!g.length){$('categoryMix').innerHTML=empty;return}let offset=0;const stops=g.map((v,i)=>{const a=offset;offset+=v.sales/total*100;return `${colors[i%colors.length]} ${a}% ${offset}%`});$('categoryMix').innerHTML=`<div class="mix"><div class="donut" style="background:conic-gradient(${stops.join(',')})" role="img" aria-label="Category shares"><div>${g.length}<br>categories</div></div><div class="mixlegend">${g.map((v,i)=>`<div class="mixrow"><i style="background:${colors[i%colors.length]}"></i><span>${esc(v.name)}</span><b>${pct(v.sales/total)}</b></div>`).join('')}</div></div>`; }
function canvas(id){const el=$(id),box=el.getBoundingClientRect(),w=Math.max(250,box.width),h=270,d=window.devicePixelRatio||1;el.width=w*d;el.height=h*d;let c=el.getContext('2d');c.scale(d,d);c.font='11px system-ui';return {c,w,h}}
function axes(id,maxY,labels){const {c,w,h}=canvas(id),m={l:49,r:14,t:16,b:42},pw=w-m.l-m.r,ph=h-m.t-m.b; c.fillStyle='#687a74';c.strokeStyle='#e4ece6';for(let i=0;i<=4;i++){let y=m.t+ph*i/4;c.beginPath();c.moveTo(m.l,y);c.lineTo(w-m.r,y);c.stroke();c.textAlign='right';c.fillText(compact(maxY*(1-i/4)),m.l-7,y+4)}c.textAlign='center';labels.forEach(([v,t])=>c.fillText(t,m.l+v*pw,h-18));return {c,w,h,x:v=>m.l+v*pw,y:v=>m.t+ph*(1-v/maxY),pw,ph}}
function trend(g){let a=[...g].sort((a,b)=>a.name.localeCompare(b.name));if(!a.length){const {c,w,h}=canvas('trend');c.fillText('No matching records',w/3,h/2);$('trendnote').textContent='No data in this selection.';table('monthlyDetail',[],false);return}let start=a[0].name,end=a.at(-1).name, map=new Map(a.map(v=>[v.name,v]));let y=+start.slice(0,4),m=+start.slice(5),months=[];while(true){let key=y+'-'+String(m).padStart(2,'0');months.push(map.get(key)||{name:key,sales:0,profit:0});if(key===end)break;if(++m===13){m=1;y++}}let max=Math.max(1,...months.map(v=>v.sales));if($('filter1').value)months=a;let n=months.length, idx=[...new Set([0,Math.round((n-1)/3),Math.round((n-1)*2/3),n-1])];let pos=i=>n===1?.5:i/(n-1);let {c,x,y:yy}=axes('trend',max,idx.map(i=>[pos(i),months[i].name]));for(let [key,color] of [['sales','#138267'],['profit','#dca64a']]){c.strokeStyle=color;c.lineWidth=2.5;c.beginPath();months.forEach((v,i)=>{let xx=x(pos(i)),p=yy(v[key]);i?c.lineTo(xx,p):c.moveTo(xx,p)});c.stroke();months.forEach((v,i)=>{c.fillStyle=color;c.beginPath();c.arc(x(pos(i)),yy(v[key]),2.8,0,Math.PI*2);c.fill()})}let peak=[...a].sort((a,b)=>b.sales-a.sales)[0];table('monthlyDetail',months.filter(v=>v.orders),false);$('trendnote').textContent='Peak month: '+peak.name+' · Sales '+fmt(peak.sales)+' · '+fmt(peak.orders)+' orders';}
function correlation(a){if(a.length<2)return NaN;let mx=a.reduce((s,r)=>s+r[8],0)/a.length,my=a.reduce((s,r)=>s+r[7],0)/a.length,c=0,x=0,y=0;for(let r of a){let u=r[8]-mx,v=r[7]-my;c+=u*v;x+=u*u;y+=v*v}return c/Math.sqrt(x*y)}
function scatter(a){let max=Math.max(1,...a.map(r=>r[7])),mx=Math.max(.01,...a.map(r=>r[8]));let {c,x,y}=axes('scatter',max,[[0,'0%'],[.25,pct(mx*.25)],[.5,pct(mx*.5)],[.75,pct(mx*.75)],[1,pct(mx)]]);c.fillStyle='rgba(19,130,103,.16)';for(let r of a){c.beginPath();c.arc(x(r[8]/mx),y(r[7]),2,0,Math.PI*2);c.fill()}let r=correlation(a);$('correlation').textContent=Number.isFinite(r)?'Pearson r = '+r.toFixed(4):'Pearson r = N/A';$('corrnote').textContent=Number.isFinite(r)?(Math.abs(r)<.1?'Very weak linear relationship in this selection.':(r>0?'Positive':'Negative')+' linear relationship in this selection.')+' Correlation does not imply causation.':'Insufficient variation or records to compute correlation.'}
function summary(data){let sales=0,profit=0,discount=0;for(const r of data){sales+=r[6];profit+=r[7];discount+=r[8]}return {sales,profit,orders:data.length,margin:sales?profit/sales:NaN,discount:data.length?discount/data.length:NaN}}
function comparison(current){
 const year=$('filter0').value;if(!year)return null;
 const prev=String(+year-1), base=rows.filter(r=>r[0].slice(0,4)===prev&&dimensions.slice(1).every((d,i)=>!$('filter'+(i+1)).value||d[1](r)===$('filter'+(i+1)).value));
 if(!base.length)return {year:prev,changes:null};
 let b=summary(base);const rel=(a,z)=>z?(a-z)/Math.abs(z)*100:NaN;
 return {year:prev,changes:[rel(current.sales,b.sales),rel(current.profit,b.profit),rel(current.orders,b.orders),(current.margin-b.margin)*100,(current.discount-b.discount)*100]};
}
function comparisonBadge(change,index){
 if(!Number.isFinite(change))return '';
 const sign=change>0?'+':'',unit=index<3?'%':' pp',tone=index===4?'neutral':change>0?'up':change<0?'down':'neutral';
 return '<span class="delta '+tone+'">'+sign+change.toFixed(2)+unit+'</span>';
}
const explorerGroups={category:r=>r[1],subcategory:r=>r[2],region:r=>r[3],city:r=>r[4],month:r=>r[0].slice(0,7)};
function explorer(){
 const dimension=$('groupBy').value||'category',metric=$('sortBy').value||'sales',query=($('groupSearch').value||'').trim().toLowerCase();
 const value=g=>metric==='margin'?g.profit/g.sales:g[metric];
 const groups=group(current,explorerGroups[dimension]).filter(g=>g.name.toLowerCase().includes(query)).sort((a,b)=>value(b)-value(a)||a.name.localeCompare(b.name));
 table('explorerTable',groups);$('explorerCount').textContent=groups.length+' matching group'+(groups.length===1?'':'s')+' · sorted highest first';
}
$('groupBy').onchange=explorer;$('sortBy').onchange=explorer;$('groupSearch').oninput=explorer;
$('printReport').onclick=()=>window.print();
function render(){current=rows.filter(r=>dimensions.every((d,i)=>!$('filter'+i).value||d[1](r)===$('filter'+i).value));let a=current,totals=summary(a),{sales:s,profit:p,discount:avg}=totals,comp=comparison(totals);
 $('scope').textContent=fmt(a.length)+' of '+fmt(rows.length)+' orders selected';
 const selected=dimensions.map(([label],i)=>{const v=$('filter'+i).value;return v?label+': '+(i===1?monthNames[+v-1]:v):''}).filter(Boolean);$('activeSelection').textContent=selected.length?selected.join(' · '):'All years, products and locations';
 let k=[['Total sales',fmt(s),'Sales in source units'],['Total profit',p.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2}),'Profit in source units'],['Total orders',fmt(a.length),'Unique source orders'],['Profit margin',s?pct(p/s):'—','Profit ÷ sales'],['Average discount',pct(avg),'Unweighted mean per order']];
 $('comparisonNote').textContent=comp?(comp.changes?'Change vs '+comp.year+' · same selected month, product and location filters · pp = percentage points':'Prior-year comparison unavailable for this selection ('+comp.year+').'):'Select a year to compare KPIs with the preceding year.';
 $('kpis').innerHTML=k.map(([l,v,d],i)=>`<article class="kpi"><small>${l}</small><strong>${v}</strong><p>${d}</p>${comp?.changes?comparisonBadge(comp.changes[i],i):''}</article>`).join('');
 const cat=group(a,r=>r[1]),sub=group(a,r=>r[2]),reg=group(a,r=>r[3]),city=group(a,r=>r[4]),state=group(a,r=>r[5]);const risk=g=>g.filter(v=>v.sales>=s/g.length&&v.profit/v.sales<p/s);
 mix(cat,s);trend(group(a,r=>r[0].slice(0,7)));bars('categories',cat,'sales',true);bars('subcategories',sub);bars('regions',reg,'sales',true);bars('cities',city);table('states',state);table('productRisk',risk(sub),true);table('cityRisk',risk(city),true);scatter(a);
 let d=group(a,r=>{let b=Math.floor(r[8]*10+1e-9)*10;return b+'–'+(b+9)+'%'}).map(v=>({...v,avgProfit:v.profit/v.orders})).sort((a,b)=>parseInt(a.name)-parseInt(b.name));bars('discounts',d,'avgProfit');
 const topProfit=g=>[...g].sort((a,b)=>b.profit-a.profit)[0];
 $('insights').innerHTML=a.length?`<ul><li><b>${esc(cat[0].name)}</b> leads category sales (${fmt(cat[0].sales)}); <b>${esc(topProfit(cat).name)}</b> leads category profit.</li><li><b>${esc(sub[0].name)}</b> leads subcategory sales. Review ${risk(sub).length} high-sales, below-margin subcategories before expanding discounts.</li><li><b>${esc(reg[0].name)}</b> leads region sales and <b>${esc(topProfit(reg).name)}</b> leads region profit. <b>${esc(city[0].name)}</b> leads city sales; ${risk(city).length} cities meet the margin review criteria.</li><li>State coverage is limited to Tamil Nadu. Test promotions using cost and experiment data before inferring discount effects.</li></ul>`:empty;
 $('export').disabled=!a.length;explorer();
}
$('export').onclick=()=>{let quote=v=>'"'+String(v).replaceAll('"','""')+'"';let csv=[['Order Date','Category','Sub Category','Region','City','State','Sales','Profit','Discount'],...current].map(r=>r.map(quote).join(',')).join('\r\n');let url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));let link=document.createElement('a');link.href=url;link.download='supermart-filtered.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
let timer;window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(render,120)});render();
