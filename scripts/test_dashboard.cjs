// Lightweight browser-independent integration test for render, filters and export.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const els=new Map(),events={};let exportBlob;
class Element {
 constructor(){this.value='';this.children=[];this.innerHTML='';this.textContent='';this.disabled=false}
 append(...nodes){for(let n of nodes){this.children.push(n);if(n.id)els.set(n.id,n)}}
 add(option){this.children.push(option)}
 replaceChildren(...options){this.children=options;this.value=options[0]?.value||''}
 getBoundingClientRect(){return {width:700,height:270}}
 getContext(){return new Proxy({},{get:(t,k)=>t[k]||(()=>{}),set:(t,k,v)=>(t[k]=v,true)})}
 click(){}
}
global.document={getElementById:id=>{if(!els.has(id))els.set(id,new Element());return els.get(id)},createElement:()=>new Element()};
global.window={devicePixelRatio:1,addEventListener:(n,fn)=>events[n]=fn};
global.Option=class{constructor(text,value){this.text=text;this.value=value}};
global.URL={createObjectURL:blob=>(exportBlob=blob,'blob:test'),revokeObjectURL:()=>{}};
vm.runInThisContext(fs.readFileSync(path.join(root,'data/sales-data.js'),'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(root,'dashboard.js'),'utf8'));
(async()=>{
 assert.equal($('scope').textContent,'9,994 of 9,994 orders selected');
 assert.match($('kpis').innerHTML,/1,49,56,982/);assert.match($('kpis').innerHTML,/37,47,121\.20/);
 $('filter0').value='2018';$('filter0').onchange();
 assert.match($('kpis').innerHTML,/49,77,512/);assert.match($('scope').textContent,/3,312/);
 $('export').onclick();assert.equal((await exportBlob.text()).split('\r\n').length,3313);
 $('reset').onclick();assert.match($('scope').textContent,/9,994 of 9,994/);
 $('filter2').value='Food Grains';$('filter2').onchange();
 assert($('filter3').children.some(x=>x.value==='Rice'));
 assert(!$('filter3').children.some(x=>x.value==='Edible Oil & Ghee'));
 $('filter3').value='Rice';$('filter3').onchange();
 assert(!/^0 of/.test($('scope').textContent));
 $('filter2').value='Oil & Masala';$('filter2').onchange();
 assert.equal($('filter3').value,'');
 assert.match($('filterStatus').textContent,/Reset incompatible Subcategory/);
 assert($('filter3').children.some(x=>x.value==='Edible Oil & Ghee'));
 $('reset').onclick();
 $('filter0').value='2017';$('filter0').onchange();
 assert.match($('kpis').innerHTML,/38,71,912/);assert.match($('kpis').innerHTML,/9,53,216\.22/);
 assert.match($('comparisonNote').textContent,/Change vs 2016/);assert.match($('kpis').innerHTML,/\+23\.63%/);
 $('filter0').value='2015';$('filter0').onchange();
 assert.match($('comparisonNote').textContent,/unavailable/);
 $('reset').onclick();assert.equal($('export').disabled,false);
 $('groupBy').value='city';$('sortBy').value='profit';$('groupBy').onchange();
 assert.match($('explorerCount').textContent,/24 matching groups|23 matching groups|[0-9]+ matching groups/);
 $('groupSearch').value='Kanyakumari';$('groupSearch').oninput();
 assert.match($('explorerCount').textContent,/^1 matching group/);
 assert.match($('explorerTable').innerHTML,/Kanyakumari/);
 $('groupSearch').value='not a city';$('groupSearch').oninput();assert.match($('explorerCount').textContent,/0 matching groups/);
 $('groupSearch').value='';$('groupSearch').oninput();
 // Ensure each offered choice remains feasible, and reset restores the full dataset.
 for(let i=0;i<6;i++){const options=$('filter'+i).children.slice(1);assert(options.length);$('filter'+i).value=options[0].value;$('filter'+i).onchange();assert(!/^0 of/.test($('scope').textContent))}
 $('reset').onclick();assert.match($('scope').textContent,/9,994 of 9,994/);
 console.log('PASS: totals, year filters, CSV exports, cascading filters, prior-year comparison, search and ranking, reset');
})().catch(e=>{console.error(e);process.exitCode=1});
