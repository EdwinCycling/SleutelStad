#include <math.h>
#include <stdint.h>
// Orthographic depth buffer for catalog thumbnails, compiled locally.
void paint(int w,int h,int count,double *p,uint8_t *rgb,uint8_t *out,double *z){
 for(int i=0;i<count;i++,p+=9,rgb+=3){
  double x=p[0],y=p[1],u=p[3]-x,v=p[4]-y,a=p[6]-x,b=p[7]-y,d=u*b-v*a;
  if(fabs(d)<1e-8)continue;
  int x0=fmax(0,floor(fmin(x,fmin(p[3],p[6])))),x1=fmin(w-1,ceil(fmax(x,fmax(p[3],p[6]))));
  int y0=fmax(0,floor(fmin(y,fmin(p[4],p[7])))),y1=fmin(h-1,ceil(fmax(y,fmax(p[4],p[7]))));
  for(int j=y0;j<=y1;j++)for(int k=x0;k<=x1;k++){
   double s=((k-x)*b-(j-y)*a)/d,t=((j-y)*u-(k-x)*v)/d;
   if(s<0||t<0||s+t>1)continue;
   int idx=j*w+k;
   double depth=p[2]+s*(p[5]-p[2])+t*(p[8]-p[2]);
   if(depth<z[idx])continue;
   z[idx]=depth;
   for(int n=0;n<3;n++)out[4*idx+n]=rgb[n];
   out[4*idx+3]=255;
  }
 }
}
