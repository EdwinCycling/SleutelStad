export const FRAME_OUTLIER_MS = 50;
const PHASES = ['lopen', 'draaien', 'stilstand'];
export function summarizeFrames(values, threshold = FRAME_OUTLIER_MS) {
  const sorted = values.filter(value => Number.isFinite(value) && value > 0).sort((a,b)=>a-b);
  const n=sorted.length;
  if (!n) return { count:0, medianMs:null, p95Ms:null, outliers:0, maxMs:null, thresholdMs:threshold };
  const medianMs=n%2?sorted[(n-1)/2]:(sorted[n/2-1]+sorted[n/2])/2;
  return { count:n, medianMs, p95Ms:sorted[Math.max(0,Math.ceil(n*.95)-1)], outliers:sorted.filter(v=>v>threshold).length, maxMs:sorted[n-1], thresholdMs:threshold };
}
export function createFrameMeter({capacity=12000,threshold=FRAME_OUTLIER_MS}={}) {
  const samples=[];
  function reset(){samples.length=0;}
  function record(milliseconds,phase='stilstand'){
    if(!Number.isFinite(milliseconds)||milliseconds<=0)return;
    samples.push({ms:milliseconds,phase:PHASES.includes(phase)?phase:'stilstand'});
    if(samples.length>capacity)samples.splice(0,samples.length-capacity);
  }
  function report(){
    const all=summarizeFrames(samples.map(s=>s.ms),threshold);
    const phases=Object.fromEntries(PHASES.map(name=>[name,summarizeFrames(samples.filter(s=>s.phase===name).map(s=>s.ms),threshold)]));
    return {all,phases};
  }
  return {record,reset,report};
}
