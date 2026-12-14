// W3C Standard Gamepad indices. Xbox layout; leave unmapped devices to the browser.
const BUTTONS = new Map([
  [0,'confirm'],[1,'back'],[2,'radar'],[3,'city'],[4,'turnLeft'],[5,'turnRight'],
  [8,'map'],[9,'menu'],[12,'up'],[13,'down'],[14,'left'],[15,'right']
]);
const zero = Object.freeze({moveX:0,moveY:0,lookX:0,lookY:0});
const empty = () => ({...zero,pressed:new Set()});
const hasPress = button => button?.pressed === true;
const clampAxis = n => Number.isFinite(n) ? Math.min(1,Math.max(-1,n)) : 0;

export function radialStick(x,y,deadZone=.20) {
  x=clampAxis(x);y=clampAxis(y);
  const r=Math.hypot(x,y);
  if(r<=deadZone)return [0,0];
  const gain=(Math.min(1,r)-deadZone)/((1-deadZone)*r);
  return [x*gain,y*gain];
}

export function createGamepadInput(readPads) {
  let mode='keyboard',index=null,last=zero,buttons=new Set(),neutralRequired=false;
  const useKeyboard=()=>{mode='keyboard';};
  const disconnect=padIndex=>{
    if(index!==padIndex)return;
    mode='keyboard';index=null;last=zero;buttons=new Set();neutralRequired=true;
  };
  function poll(focused=true) {
    if(!focused){neutralRequired=true;useKeyboard();return empty();}
    let pads;
    try{pads=Array.from(readPads()||[]).filter(p=>p?.connected!==false&&p?.mapping==='standard'&&p.axes?.length>=4&&p.buttons?.length>=16);}
    catch{pads=[];}
    const pad=pads.find(p=>p.index===index)||pads[0];
    if(!pad){if(index!==null)disconnect(index);return empty();}
    if(index!==null&&index!==pad.index)disconnect(index);
    index=pad.index;
    const [moveX,moveY]=radialStick(pad.axes[0],pad.axes[1]);
    const [lookX,lookY]=radialStick(pad.axes[2],pad.axes[3]);
    const axes={moveX,moveY,lookX,lookY};
    const down=new Set([...BUTTONS].filter(([i])=>hasPress(pad.buttons[i])).map(([,name])=>name));
    const pressed=new Set([...down].filter(name=>!buttons.has(name)));
    // A held stick must not keep stealing keyboard focus just because frames pass.
    const stickMoved=(x,y,px,py)=>Math.hypot(x,y)>0.08 && (Math.hypot(px,py)<=0.08||Math.hypot(x-px,y-py)>.12);
    const motion=stickMoved(moveX,moveY,last.moveX,last.moveY)||stickMoved(lookX,lookY,last.lookX,last.lookY);
    last=axes;buttons=down;
    if(neutralRequired){
      if(!down.size&&Math.hypot(moveX,moveY,lookX,lookY)<.06)neutralRequired=false;
      return empty();
    }
    if(pressed.size||motion)mode='gamepad';
    return mode==='gamepad'?{...axes,pressed}:empty();
  }
  return {poll,useKeyboard,disconnect,get mode(){return mode;}};
}

export function connectGamepad(onChange) {
  const input=createGamepadInput(()=>navigator.getGamepads?.());
  let announced='';
  function announce(){
    if(announced===input.mode)return;
    announced=input.mode;document.documentElement.dataset.input=announced;onChange?.(announced);
  }
  const watched=new WeakSet();
  function watch(win){
    if(!win||watched.has(win))return;
    watched.add(win);
    const keyboard=e=>{if(e.isTrusted){input.useKeyboard();announce();}};
    win.addEventListener('keydown',keyboard,true);
    win.addEventListener('pointerdown',keyboard,true);
    win.addEventListener('wheel',keyboard,{passive:true,capture:true});
    win.addEventListener('pointermove',e=>{
      if(Math.abs(e.movementX||0)+Math.abs(e.movementY||0)>1)keyboard(e);
    },{passive:true,capture:true});
  }
  watch(window);
  addEventListener('gamepaddisconnected',e=>{input.disconnect(e.gamepad?.index);announce();});
  return {
    poll(){
      const frame=input.poll(!document.hidden&&document.hasFocus());
      announce();return frame;
    },
    watch,get mode(){return input.mode;}
  };
}

export function menuStep(pressed) {
  return Number(pressed.has('down')||pressed.has('right'))-Number(pressed.has('up')||pressed.has('left'));
}

const CONTROL='button:not(:disabled),a[href],summary,input:not(:disabled):not([type=hidden]),select:not(:disabled),textarea:not(:disabled)';

export function menuControls(area) {
  return [...(area?.querySelectorAll(CONTROL)??[])].filter(el=>el.getClientRects().length&&
    el.getAttribute('aria-disabled')!=='true'&&getComputedStyle(el).visibility!=='hidden');
}

export function controllerFocus(el) {
  el?.focus({preventScroll:true});
  el?.scrollIntoView?.({block:'nearest',inline:'nearest'});
}

export function driveGamepadMenu(area,frame,{prefer,confirmUnfocused=false}={}) {
  if(!area||!frame.pressed.size)return false;
  const live=area.ownerDocument.activeElement,keys=frame.pressed;
  const sideways=Number(keys.has('right'))-Number(keys.has('left'));
  if(sideways&&area.contains(live)&&live.tagName==='SELECT'&&!live.disabled){
    const choices=[...live.options].map((opt,i)=>({opt,i})).filter(({opt})=>!opt.disabled&&opt.parentElement?.disabled!==true);
    if(!choices.length)return false;
    const selected=choices.findIndex(({i})=>i===live.selectedIndex);
    const next=choices[Math.min(choices.length-1,Math.max(0,selected+sideways))].i;
    if(next!==live.selectedIndex){
      live.selectedIndex=next;live.dispatchEvent(new live.ownerDocument.defaultView.Event('change',{bubbles:true}));
    }
    return true;
  }
  const direction=menuStep(keys);
  if(!direction&&!keys.has('confirm'))return false;
  const options=menuControls(area);
  if(!options.length)return false;
  const i=options.indexOf(live);
  const preferred=options.includes(prefer)?prefer:null;
  if(direction){
    controllerFocus(i<0?(preferred??options[direction>0?0:options.length-1]):options[(i+direction+options.length)%options.length]);return true;
  }
  const target=i<0?(preferred??options[0]):live;
  controllerFocus(target);
  if((i>=0||confirmUnfocused)&&!target.matches('select,textarea,input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit])'))target.click();
  return true;
}
