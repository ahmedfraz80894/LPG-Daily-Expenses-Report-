const W={title:['LPG Khata','ایل پی جی کھاتہ'],sale:['Sale','فروخت'],customers:['Credit','ادھار کھاتے'],report:['Report','رپورٹ'],backup:['Backup','بیک اپ'],
cash:['Cash','نقد'],credit:['Credit','ادھار'],kg:['Gas (kg)','گیس (کلو)'],rate:['Rate per kg','فی کلو ریٹ'],save:['Save sale','فروخت محفوظ کریں'],entries:['Entries for this date','اس تاریخ کا اندراج'],
name:['Customer name','گاہک کا نام'],phone:['WhatsApp number','واٹس ایپ نمبر'],addCust:['Add customer','گاہک شامل کریں'],editPhone:['Change number','نمبر بدلیں'],del:['Delete','حذف'],wa:['Send bill on WhatsApp','واٹس ایپ پر بل بھیجیں'],
paid:['Payment received','وصول شدہ رقم'],addPay:['Save payment','وصولی محفوظ کریں'],note:['Data stays on this phone. Make a backup every day.','ڈیٹا اسی فون میں رہتا ہے۔ روزانہ بیک اپ بنائیں۔'],make:['Create backup','بیک اپ بنائیں'],restore:['Restore backup','بیک اپ واپس لائیں'],
amount:['Amount','رقم'],prev:['Previous balance','پچھلا بقایا'],month:['This month purchases','اس مہینے کی خریداری'],got:['Paid this month','اس مہینے ادائیگی'],due:['Balance due','باقی رقم'],
total:['Total gas sold','کل فروخت شدہ گیس'],cashS:['Cash sales','نقد فروخت'],creditS:['Credit sales','ادھار فروخت'],recv:['Credit recovered','ادھار کی وصولی'],hand:['Cash received today','آج کی کل وصولی'],owed:['Total outstanding','کل بقایا ادھار'],
pick:['Choose a customer','گاہک منتخب کریں'],sure:['Delete this entry?','یہ اندراج حذف کریں؟'],used:['This customer has entries and cannot be deleted.','اس گاہک کا حساب موجود ہے، حذف نہیں ہو سکتا۔'],nophone:['Add a WhatsApp number first.','پہلے واٹس ایپ نمبر لکھیں۔'],bad:['Not a valid backup file.','درست بیک اپ فائل نہیں ہے۔'],replace:['Replace current data with this backup?','موجودہ ڈیٹا کی جگہ بیک اپ لائیں؟'],fail:['Could not save the data.','ڈیٹا محفوظ نہیں ہو سکا۔'],hello:['Dear','محترم'],bill:['your gas bill for','آپ کا گیس بل، مہینہ']};
const $=id=>document.getElementById(id);
let lang='ur',db={custs:[],items:[],rate:''},sel=null,ok=true;
try{lang=localStorage.getItem('lpg-lang')||'ur';const s=localStorage.getItem('lpg-v1');if(s)db=JSON.parse(s)}catch(e){ok=false}
const t=k=>W[k][lang==='ur'?1:0];
function store(){try{if(!ok)throw 0;localStorage.setItem('lpg-v1',JSON.stringify(db))}catch(e){alert(t('fail'))}}
const pad=n=>String(n).padStart(2,'0'),now=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const num=n=>(Math.round(n*100)/100).toLocaleString('en-PK'),rs=n=>'Rs '+num(n);
const sum=(a,k='amt')=>a.reduce((s,x)=>s+(x[k]||0),0);
const balance=a=>sum(a.filter(x=>x.type==='credit'))-sum(a.filter(x=>x.type==='pay'));
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function line(label,value){const d=el('div',undefined,'sum');d.append(el('span',label),el('span',value));return d}
function entry(x){
 const c=db.custs.find(c=>c.id===x.cust),r=el('div',undefined,'row'),s=el('span',(c?c.name+' — ':'')+(x.type==='pay'?t('paid'):t(x.type)));
 s.append(el('small',x.date+(x.kg?` | ${num(x.kg)} kg × ${num(x.rate)}`:'')));
 const b=el('button',t('del'));b.onclick=()=>{if(confirm(t('sure'))){db.items=db.items.filter(y=>y!==x);store();render()}};
 r.append(s,el('b',rs(x.amt)),b);return r;
}
function stats(c,m){
 const all=db.items.filter(x=>x.cust===c.id),inM=all.filter(x=>x.date.startsWith(m));
 const prev=balance(all.filter(x=>x.date.slice(0,7)<m)),buy=inM.filter(x=>x.type==='credit'),got=sum(inM.filter(x=>x.type==='pay'));
 return{all,inM,prev,buy:sum(buy),kg:sum(buy,'kg'),got,due:prev+sum(buy)-got};
}
function render(){
 const chosen=$('who').value;
 $('who').replaceChildren(new Option(t('pick'),''),...db.custs.map(c=>new Option(c.name,c.id)));$('who').value=db.custs.some(c=>c.id===chosen)?chosen:'';
 $('today').replaceChildren(...db.items.filter(x=>x.date===$('date').value).reverse().map(entry));
 $('list').replaceChildren(...db.custs.map(c=>{const r=el('div',undefined,'row'),b=el('button',c.name);b.onclick=()=>{sel=c.id;render();$('detail').scrollIntoView()};const s=el('span');s.append(b);r.append(s,el('b',rs(balance(db.items.filter(x=>x.cust===c.id)))));return r}));
 const c=db.custs.find(c=>c.id===sel);$('detail').hidden=!c;
 if(c){const s=stats(c,$('month').value);$('dName').textContent=c.name+' '+c.phone;
  $('bill').replaceChildren(line(t('prev'),rs(s.prev)),line(t('month'),`${num(s.kg)} kg | ${rs(s.buy)}`),line(t('got'),rs(s.got)),line(t('due'),rs(s.due)));
  $('history').replaceChildren(...s.inM.sort((a,b)=>b.date.localeCompare(a.date)).map(entry))}
 const d=db.items.filter(x=>x.date===$('rDate').value),cash=d.filter(x=>x.type==='cash'),cr=d.filter(x=>x.type==='credit'),pay=sum(d.filter(x=>x.type==='pay'));
 $('rBody').replaceChildren(line(t('total'),num(sum(d,'kg'))+' kg'),line(t('cashS'),`${num(sum(cash,'kg'))} kg | ${rs(sum(cash))}`),line(t('creditS'),`${num(sum(cr,'kg'))} kg | ${rs(sum(cr))}`),line(t('recv'),rs(pay)),line(t('hand'),rs(sum(cash)+pay)),line(t('owed'),rs(balance(db.items))),...d.map(entry));
}
function setLang(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ur'?'rtl':'ltr';
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
 document.querySelectorAll('[data-p]').forEach(e=>e.placeholder=t(e.dataset.p));
 $('lang').value=lang;calc();render();
}
const total=()=>Math.round($('kg').value*$('rate').value);
function calc(){$('amount').textContent=t('amount')+': '+rs(total())}
$('lang').onchange=e=>{lang=e.target.value;try{localStorage.setItem('lpg-lang',lang)}catch(_){}setLang()};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==b.dataset.tab);document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('on',x===b));render()});
$('type').onchange=()=>{$('who').hidden=$('type').value!=='credit';$('who').required=!$('who').hidden};
$('kg').oninput=$('rate').oninput=calc;
$('saleForm').onsubmit=e=>{e.preventDefault();const type=$('type').value;
 db.rate=$('rate').value;db.items.push({id:uid(),date:$('date').value,type,cust:type==='credit'?$('who').value:'',kg:+$('kg').value,rate:+$('rate').value,amt:total()});
 store();$('kg').value='';$('who').value='';calc();render()};
$('custForm').onsubmit=e=>{e.preventDefault();const name=$('name').value.trim();if(!name)return;db.custs.push({id:uid(),name,phone:$('phone').value.trim()});e.target.reset();store();render()};
$('payForm').onsubmit=e=>{e.preventDefault();db.items.push({id:uid(),date:now(),type:'pay',cust:sel,amt:+$('pay').value});$('month').value=now().slice(0,7);$('pay').value='';store();render()};
$('editPhone').onclick=()=>{const c=db.custs.find(c=>c.id===sel),p=prompt(t('phone'),c.phone);if(p!==null){c.phone=p.trim();store();render()}};
$('delCust').onclick=()=>{if(db.items.some(x=>x.cust===sel))return alert(t('used'));if(confirm(t('del')+'?')){db.custs=db.custs.filter(c=>c.id!==sel);store();render()}};
$('wa').onclick=()=>{const c=db.custs.find(c=>c.id===sel),m=$('month').value,s=stats(c,m);
 let p=c.phone.replace(/\D/g,'').replace(/^00/,'').replace(/^0/,'92');if(!p)return alert(t('nophone'));
 const msg=`${t('hello')} ${c.name}، ${t('bill')} ${m}\n${t('prev')}: ${rs(s.prev)}\n${t('month')}: ${num(s.kg)} kg, ${rs(s.buy)}\n${t('got')}: ${rs(s.got)}\n${t('due')}: ${rs(s.due)}`;
 location.href=`https://wa.me/${p}?text=${encodeURIComponent(lang==='en'?msg.replace('،',','):msg)}`};
$('month').onchange=$('rDate').onchange=$('date').onchange=render;
$('save').onclick=()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download=`lpg-backup-${now()}.json`;a.click()};
$('load').onclick=()=>$('file').click();
$('file').onchange=async()=>{try{const d=JSON.parse(await $('file').files[0].text());if(!Array.isArray(d.custs)||!Array.isArray(d.items))throw 0;if(confirm(t('replace'))){db=d;ok=true;sel=null;store();render()}}catch(e){alert(t('bad'))}$('file').value=''};
$('date').value=$('rDate').value=now();$('month').value=now().slice(0,7);$('rate').value=db.rate;
document.querySelector('[data-tab=sale]').classList.add('on');setLang();
navigator.storage?.persist?.();
if(location.protocol.startsWith('http')&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
