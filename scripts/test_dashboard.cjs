// Lightweight browser-independent integration test for render, filters and export.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const els=new Map(),events={};let exportBlob;
class Element {
 constructor(){this.value='';this.children=[];this.innerHTML='';this.textContent='';this.disabled=false}
 append(...nodes){for(let n of nodes){this.children.push(n);if(n.id)els.set(n.id,n)}}
 add(option){this.children.push(option)}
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
 $('filter2').value='Bakery';$('filter3').value='Health Drinks';$('filter3').onchange();
 assert.match($('scope').textContent,/^0 of/);assert.equal($('export').disabled,true);
 $('reset').onclick();assert.equal($('export').disabled,false);
 console.log('PASS: totals, 2018 filter, 3,312 exported rows, reset, empty selection, export state');
})().catch(e=>{console.error(e);process.exitCode=1});
