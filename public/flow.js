// 開始頁、大廳、設定：版面用設計圖，功能撳返原本嘅掣
(()=>{
const $=id=>document.getElementById(id), q=s=>document.querySelectorAll(s);
const set=(c,v)=>q('.screen .'+c).forEach(e=>{ if(e.textContent!==String(v)) e.textContent=v; });
let setup=false, lastMsg='';
function layout(){
  const w=Math.min(innerWidth,480), h=innerHeight, s=Math.min(w/1449,h/2576);
  q('.part').forEach(p=>{
    const y0=+p.dataset.y0,y1=+p.dataset.y1, c=p.classList;
    p.style.cssText=`width:${1449*s}px;height:${(y1-y0)*s}px;left:${(innerWidth-1449*s)/2}px;`+
      (c.contains('top')?'top:0':c.contains('bot')?'bottom:0':
       c.contains('mid')?`top:${300*s+(h-2576*s)/2}px`:`top:${(h-2576*s)/2}px`);
    p.firstChild.style.transform=`scale(${s}) translateY(${-y0}px)`;
  });
}
function mark(){
  const mode=document.querySelector('.mode-tabs .tab.active')?.dataset.mode||'ai';
  q('#fLobby [data-act^="mode:"]').forEach(b=>b.classList.toggle('on',b.dataset.act==='mode:'+mode));
  q('#fSetup [data-act^="size:"],#fSetup [data-act^="special:"]').forEach(b=>{
    const [k,v]=b.dataset.act.split(':'), on=$(k).value===v;
    b.classList.toggle('on',on);
    b.classList.toggle('dim',!on&&(v==='medium'||v==='random'));
    b.setAttribute('aria-pressed',String(on));
  });
  const u=currentUser||{};
  set('vLv',u.level??1); set('vCoin',(u.tokens??300).toLocaleString()); set('vEn',(u.energy??5)+'/5');
  set('vMode',{room:'房號對戰',ai:'對電腦',local:'同機雙人'}[mode]);
  set('vMax','最多 '+({short:3,medium:6,long:8})[$('size').value]+' 張');
  $('joinRow').hidden=mode!=='room';
  q('#fLobby .st i').forEach(e=>{ const n=String(friendsData.onlineCount||0); if(e.textContent!==n) e.textContent=n; });
  q('#fLobby .st span').forEach(e=>{ if(e.textContent==='已滿') e.style.visibility=(u.energy??5)<5?'hidden':''; });
}
function toast(m){ $('fToast').textContent=m; $('fToast').hidden=false; setTimeout(()=>$('fToast').hidden=true,3500); }
function sync(){
  const lobby=!document.body.classList.contains('in-game')&&!$('view-home').classList.contains('hidden')&&!$('lobby').classList.contains('hidden');
  if(!lobby) setup=false;
  $('fLobby').hidden=!lobby||setup; $('fSetup').hidden=!setup;
  const m=$('lobbyMsg')?.textContent.trim()||'';
  if(m&&m!==lastMsg&&lobby) toast(m);
  lastMsg=m; mark();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]'); if(!b) return;
  const [a,v]=b.dataset.act.split(':');
  const nav=n=>document.querySelector(`#bottomNav [data-view="${n}"]`).click();
  if(a==='splash') b.remove();
  else if(a==='mode') document.querySelector(`.mode-tabs [data-mode="${v}"]`).click();
  else if(a==='size'||a==='special') $(a).value=v;
  else if(a==='go') setup=true;
  else if(a==='back') setup=false;
  else if(a==='start'){ setup=false; $('createBtn').click(); }
  else if(a==='join'){ $('joinCode').value=$('fCode').value.toUpperCase(); setup=false; $('joinBtn').click(); }
  else if(a==='lang') document.querySelector('[data-lang-open]').click();
  else if(a==='friends'){ nav('profile'); setTimeout(()=>$('friendsList')?.scrollIntoView(),100); }
  else nav(a);
  sync();
});
window.confirmFriendRemove=id=>new Promise(done=>{
  const d=$('fDel'), f=(friendsData.friends||[]).find(x=>String(x.id)===id);
  d.querySelector('p').textContent=`確定要刪除好友「${f?f.name:''}」？刪除後要重新發送邀請先可以加返。`;
  const end=ok=>{ d.close(); done(ok); };
  d.querySelectorAll('button').forEach(b=>b.onclick=()=>end(b.value==='yes'));
  d.oncancel=()=>done(false);
  d.showModal();
});
$('size').value='medium';
addEventListener('resize',layout); layout(); sync(); setInterval(sync,250);
})();
