"use strict";
let items=[];try{items=JSON.parse(localStorage.getItem('era-expenses')||'[]');}catch(e){items=[];}
if(!Array.isArray(items))items=[];
const msg=document.getElementById('msg');
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function fmt(n){return 'Rs '+Math.round(n).toLocaleString('en-PK');}
function save(){localStorage.setItem('era-expenses',JSON.stringify(items));}
function render(){const now=new Date();const todayStr=now.toDateString();
 const today=items.filter(i=>new Date(i.ts).toDateString()===todayStr).reduce((s,i)=>s+i.amount,0);
 const monthItems=items.filter(i=>{const d=new Date(i.ts);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();});
 const month=monthItems.reduce((s,i)=>s+i.amount,0);
 document.getElementById('today').textContent=fmt(today);
 document.getElementById('month').textContent=fmt(month);
 document.getElementById('count').textContent=items.length;
 const byCat={};monthItems.forEach(i=>byCat[i.category]=(byCat[i.category]||0)+i.amount);
 const cats=Object.entries(byCat).sort((a,b)=>b[1]-a[1]);const max=cats.length?cats[0][1]:1;
 document.getElementById('chart').innerHTML=cats.length?cats.map(([c,v])=>
  '<div class="bar-row"><span>'+esc(c)+'</span><div class="bar-track"><div class="bar-fill" style="width:'+Math.round(v/max*100)+'%"></div></div><span style="text-align:right">'+fmt(v)+'</span></div>').join('')
  :'<p class="small">No expenses this month yet.</p>';
 const list=document.getElementById('list');
 list.innerHTML=items.length?items.slice(0,30).map(i=>
  '<div class="exp"><div class="grow"><div>'+esc(i.note||i.category)+'</div><div class="small">'+esc(i.category)+' · '+new Date(i.ts).toLocaleDateString('en-GB')+'</div></div><b>'+fmt(i.amount)+'</b><button class="ghost" data-del="'+i.id+'" style="padding:5px 11px" aria-label="Delete expense">&#10005;</button></div>').join('')
  :'<p class="small">No expenses recorded yet. Add your first one above.</p>';
 list.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{items=items.filter(x=>x.id!==+b.dataset.del);save();render();msg.textContent='Expense deleted.';});}
function add(){const amount=+document.getElementById('amount').value;
 if(!(amount>0)){msg.textContent='Enter an amount above zero.';document.getElementById('amount').focus();return;}
 items.unshift({id:Date.now(),amount,category:document.getElementById('category').value,
  note:document.getElementById('note').value.trim(),ts:Date.now()});
 document.getElementById('amount').value='';document.getElementById('note').value='';
 msg.textContent='Expense added.';save();render();}
document.getElementById('addBtn').onclick=add;
document.getElementById('note').addEventListener('keydown',e=>{if(e.key==='Enter')add();});
document.getElementById('amount').addEventListener('keydown',e=>{if(e.key==='Enter')add();});
document.getElementById('csvBtn').onclick=()=>{if(!items.length){msg.textContent='Nothing to export yet.';return;}
 const rows=[['Date','Category','Note','Amount (Rs)']].concat(items.map(i=>[new Date(i.ts).toISOString().slice(0,10),i.category,(i.note||'').replace(/"/g,'""'),i.amount]));
 const csv=rows.map(r=>r.map(c=>'"'+c+'"').join(',')).join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
 a.download='era-expenses.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 msg.textContent='CSV exported.';};
render();
