export const fresh=()=>({score:0,keys:0,errors:0,done:false,open:false,stolen:false,hit:false,step:0});
export function answer(state, question, choice){
 if(state.done) return false;
 if(question.correct!==choice){state.errors++;state.score=Math.max(0,state.score-5);return false;}
 state.score+=question.level*10;
 state.step++;
 return true;
}
export function earn(state,total=3){if(state.done||!total||state.step!==total)return false;state.done=true;state.keys++;return true;}
export function theft(state){if(state.hit)return 'none';state.hit=true;if(state.keys){state.keys--;state.stolen=true;return 'key';}state.score=Math.max(0,state.score-10);return 'points';}
export function recover(state){if(!state.stolen)return false;state.stolen=false;state.keys++;return true;}
export function unlock(state){if(state.open||!state.keys)return false;state.keys--;state.open=true;return true;}
