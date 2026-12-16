import {ENTRY_GATES,ENTRY_GATE_COLLIDER} from './steenwerf-poort-data.js';

export const GATE_CHANGE_PRICE = 25;
export const entryGate = id => ENTRY_GATES.find(gate => gate.id === id);
export function gateChoice(currentId, nextId, balance) {
  if (!entryGate(nextId)) return {kind:'invalid',cost:0};
  if (currentId===nextId) return {kind:'same',cost:0};
  if (!entryGate(currentId)) return {kind:'free',cost:0};
  return {kind:balance<GATE_CHANGE_PRICE?'insufficient':'paid',cost:GATE_CHANGE_PRICE};
}
export function entryGateWalkShapes({x,z}) {
  return ENTRY_GATE_COLLIDER.filter(({center,size})=>center[1]-size[1]/2<1.8)
    .map(({center:[dx,,dz],size:[w,,d]})=>({minX:x-dx-w/2,maxX:x-dx+w/2,minZ:z-dz-d/2,maxZ:z-dz+d/2}));
}

export function mountEntryGatePicker({dialog,changeButton,read,commit}) {
  const title=dialog.querySelector('h2'), cards=dialog.querySelector('.gate-cards');
  const status=dialog.querySelector('[role=status]'), cancel=dialog.querySelector('[data-gate-cancel]');
  const submit=dialog.querySelector('[data-gate-submit]');
  let picked=null, first=false, pending=false, returnTo=null;
  const draw=()=>{
    for(const b of cards.children) {
      b.setAttribute('aria-pressed',String(b.value===picked));
      b.disabled=pending;
    }
    const {id,balance}=read();
    const action=gateChoice(id,picked,balance);
    submit.disabled=pending||['invalid','insufficient'].includes(action.kind);
    submit.textContent=pending?'Even wachten…':first?'Kies deze poort':action.kind==='paid'?'Wissel voor '+action.cost+' dukaten':action.kind==='insufficient'?'Niet genoeg dukaten':'Poort behouden';
    cancel.hidden=first;
    cancel.disabled=pending;
  };
  function close() { dialog.close();returnTo?.focus({preventScroll:true}); }
  function open(required=false) {
    if(dialog.open)return;
    const {id}=read(); first=required; picked=id||null; status.textContent='';
    title.textContent=first?'Kies je poort':'Wissel je poort';
    returnTo=document.activeElement; draw(); dialog.showModal();
    (cards.querySelector('[aria-pressed="true"]')||cards.firstElementChild)?.focus();
  }
  for(const gate of ENTRY_GATES){
    const b=document.createElement('button');b.type='button';b.value=gate.id;
    const img=document.createElement('img');img.src=gate.preview;img.alt='';img.loading='lazy';
    const name=document.createElement('span');name.textContent=gate.name;
    b.append(img,name);b.onclick=()=>{picked=gate.id;status.textContent='';draw();};cards.append(b);
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();if(!first&&!pending)close();});
  cancel.onclick=close;
  changeButton.onclick=()=>open(!read().id);
  submit.onclick=async()=>{
    if(pending)return;
    const {id,balance}=read(), action=gateChoice(id,picked,balance);
    if(action.kind==='same'){close();return;}
    if(!['free','paid'].includes(action.kind))return;
    pending=true; draw();
    try {await commit(picked,action.cost);close();}
    catch(error){status.textContent=error.message||'De poort is niet bewaard. Probeer opnieuw.';}
    finally{pending=false;draw();}
  };
  return {open,dialog};
}
