// Startup selection only. Runtime context recovery requires rebinding the
// input canvas and is deliberately separate from initial renderer selection.
export function chooseCityGraphics({webgl,canvas}){
 try{
  const candidate=webgl();
  if(candidate)return candidate;
 }catch{
  // Browsers and drivers may expose a context but reject renderer setup.
 }
 return canvas();
}
