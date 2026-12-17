export const SPRINTER_MODELS=Object.freeze({
 'parkspoor-sprinter':{file:'parkspoor/parkspoor-sprinter.glb',sha256:'6a5fb5af922b0a316352494f52ac8d7a0a39384498e7bd8fc9a7841a1ace3ec7',triangles:57879,bounds:[[-.179,-.004,-.55],[.179,.583864,.55]],category:'voertuig',couplerOffset:.55,couplerY:.106,rideable:false},
 'parkspoor-sprinter-staart':{file:'parkspoor/parkspoor-sprinter-staart.glb',sha256:'79238402aec7dab039a7faa2896226368bc7f960e5e9e4260589d8e82135e11a',triangles:58126,bounds:[[-.179,-.004,-.55],[.179,.494,.55]],category:'voertuig',couplerOffset:.55,couplerY:.106,rideable:false}
});
export const SPRINTER_PARTS=Object.freeze([{
 id:'parkspoor-sprinter',label:'NS Sprinter · geel',version:'1.0.0',price:18,layer:'railVehicle',category:'Spoor',trackOnly:true,trackKind:'voertuig',modelPath:'parkspoor/parkspoor-sprinter.glb',sha256:SPRINTER_MODELS['parkspoor-sprinter'].sha256,triangles:SPRINTER_MODELS['parkspoor-sprinter'].triangles,bounds:{min:SPRINTER_MODELS['parkspoor-sprinter'].bounds[0],max:SPRINTER_MODELS['parkspoor-sprinter'].bounds[1],size:[.358,.587864,1.1]},rideable:false,rideableType:'none',trainLength:2.2,assembly:{tail:'parkspoor-sprinter-staart',tailYawOffset:180,centerSpacing:1.1,wheelSamples:[-.325,.325],curveRadius:4.8}
}]);
