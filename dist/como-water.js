import {COMO_LAKE_Y} from './como-layout.js';
export function mountComoWater(T,parent){
 const geometry=new T.PlaneGeometry(78,79).rotateX(-Math.PI/2);
 return mountReflectiveWater(T,parent,{geometry,x:-15,y:COMO_LAKE_Y,z:103.5,nearCamera:camera=>camera.position.z>=40});
}
export function mountReflectiveWater(T,parent,{geometry,x=0,y=0,z=0,river=false,nearCamera=()=>true}){
 const target=new T.WebGLRenderTarget(512,288,{depthBuffer:true});
 const mirror=new T.PerspectiveCamera(),clip=new T.Plane(),normal=new T.Vector3(0,1,0);
 const view=new T.Vector3(),aim=new T.Vector3(),origin=new T.Vector3(0,y,0);
 const clipVector=new T.Vector4(),q=new T.Vector4(),uvTransform=new T.Matrix4();
 const uniforms={time:{value:0},river:{value:river?1:0},reflection:{value:target.texture},mirrorUV:{value:uvTransform}};
 const mat=new T.ShaderMaterial({uniforms,vertexShader:`
 uniform mat4 mirrorUV;
 varying vec3 waterWorld;
 varying vec4 reflectedPos;
 void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  waterWorld=w.xyz; reflectedPos=mirrorUV*w;
  gl_Position=projectionMatrix*viewMatrix*w;
 }`,fragmentShader:`
 uniform sampler2D reflection;
 uniform float time;
 uniform float river;
 varying vec3 waterWorld;
 varying vec4 reflectedPos;
 float rand(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}
 float noise(vec2 v){
  vec2 i=floor(v),f=fract(v); f=f*f*(3.-2.*f);
  return mix(mix(rand(i),rand(i+vec2(1.,0.)),f.x),mix(rand(i+vec2(0.,1.)),rand(i+vec2(1.)),f.x),f.y);
 }
 void main(){
  vec2 p=waterWorld.xz;
  float t=time, a=sin(dot(p,vec2(2.5,4.2))+.76*t+2.0*sin(p.x*1.03+p.y*.23));
  float b=sin(dot(p,vec2(-4.4,6.8))-1.0*t+1.6*noise(p*.7));
  float c=sin(dot(p,vec2(3.1,-13.7))+.86*t+.75*a);
  vec3 n=normalize(vec3(a*.075+b*.030,1.,b*.081+c*.022));
  vec3 eye=normalize(cameraPosition-waterWorld);
  float nearEdge=mix(exp(-max(0.,p.y-64.)*.28),.25,river);
  float grain=.8+.24*noise(p*2.35)+.12*noise(p*6.32);
  vec3 stone=vec3(.11,.18,.125)*(grain+.11*a);
  vec3 deep=mix(vec3(.029,.105,.122),vec3(.041,.094,.087),river)*(grain+.03*b);
  vec2 uv=reflectedPos.xy/reflectedPos.w;
  float distanceToEye=length(cameraPosition-waterWorld);
  float calm=1.-.7*smoothstep(28.,94.,distanceToEye);
  vec2 distorted=uv+vec2(a*.0055+b*.005, b*.007+c*.005)*(1.-nearEdge*.54)*calm;
  vec3 reflected=texture2D(reflection,clamp(distorted,vec2(.002),vec2(.998))).rgb;
  float fresnel=.026+.91*pow(1.-clamp(dot(n,eye),0.,1.),4.0);
  vec3 outColor=mix(mix(deep,stone,nearEdge*.86),reflected,clamp(fresnel,.12,.87));
  float sparkle=pow(max(0.,dot(n,normalize(eye+vec3(-.25,.25,.87)))),100.)*.055;
  float fog=smoothstep(69.,160.,distanceToEye);
  gl_FragColor=vec4(mix(outColor+sparkle,vec3(.411,.657,.715),fog*.58),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 const water=new T.Mesh(geometry,mat);water.position.set(x,y,z);parent.add(water);
 water.userData.reflectiveLake=true;
 const lastPosition=new T.Vector3(Infinity,Infinity,Infinity),lastRotation=new T.Quaternion();
 let lastUpdate=-Infinity;
 water.onBeforeRender=(renderer,scene,camera)=>{
  if(camera===mirror||camera.position.y<=y||!nearCamera(camera))return;
  // Keep the 3D water surface updating every frame, but refresh its mirror
  // at most ~15 Hz during light movement. A sharp turn refreshes immediately.
  if(Math.abs(uniforms.time.value-lastUpdate)<.066&&lastPosition.distanceToSquared(camera.position)<.055&&lastRotation.angleTo(camera.quaternion)<.055)return;
  lastUpdate=uniforms.time.value;lastPosition.copy(camera.position);lastRotation.copy(camera.quaternion);
  mirror.copy(camera,false);
  mirror.position.y=2*y-camera.position.y;
  camera.getWorldDirection(view);view.y=-view.y;
  aim.copy(mirror.position).add(view);
  mirror.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(normal);
  mirror.lookAt(aim);mirror.updateMatrixWorld();
  uvTransform.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
   .multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
  clip.setFromNormalAndCoplanarPoint(normal,origin).applyMatrix4(mirror.matrixWorldInverse);
  clipVector.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant);
  const a=mirror.projectionMatrix.elements;
  q.set((Math.sign(clipVector.x)+a[8])/a[0],(Math.sign(clipVector.y)+a[9])/a[5],-1,(1+a[10])/a[14]);
  clipVector.multiplyScalar(2/clipVector.dot(q));
  a[2]=clipVector.x;a[6]=clipVector.y;a[10]=clipVector.z+1-.003;a[14]=clipVector.w;
  const previous=renderer.getRenderTarget(),shadows=renderer.shadowMap.autoUpdate;
  const viewport=renderer.getViewport(new T.Vector4());
  water.visible=false;renderer.shadowMap.autoUpdate=false;
  try{
   renderer.setRenderTarget(target);renderer.state.buffers.depth.setMask(true);
   renderer.clear();renderer.render(scene,mirror);
  }finally{
   renderer.setRenderTarget(previous);renderer.setViewport(viewport);
   renderer.shadowMap.autoUpdate=shadows;water.visible=true;
  }
 };
 return {mesh:water,update(time){uniforms.time.value=time;},
  dispose(){parent.remove(water);target.dispose();mat.dispose();geometry.dispose();}
 };
}
