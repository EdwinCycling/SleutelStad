const WALK_LEVEL = .0575;
const LEFT = -11.85, CURB = -6.2, DOOR = -8.14;
const A = 1.515, B = 4.77;

export function libraryApproach() {
  const tiles = [];
  const add = (x0,x1,z0,z1,color,layer=0) => {
    if (x1>x0 && z1>z0) tiles.push({x0,x1,z0,z1,color,layer,y:WALK_LEVEL + layer*.0008});
  };
  add(LEFT,CURB,A,B,'#9b8a78');
  add(DOOR-.92,DOOR+.92,.996,A,'#c9b9a2');
  const warm=['#b88870','#b18470','#a47766','#bd947c'];
  const neutral=['#cab49d','#cfbda9','#baa894','#c4b099'];
  const limits=[LEFT,DOOR-.92,DOOR+.92,CURB];
  const depth=(B-A)/16;
  for(let row=0; row<16; row++){
    const z=A+row*depth;
    for(let strip=0;strip<3;strip++){
      const lo=limits[strip], hi=limits[strip+1], width=strip===1?.37:.43;
      const palette=strip===1?neutral:warm;
      for(let x=lo-(row%2)*width/2,col=0;x<hi;x+=width,col++){
        add(Math.max(lo,x)+.007,Math.min(hi,x+width)-.007,z+.007,z+depth-.007,
          palette[(col*3+row*5+strip)%palette.length],1);
      }
    }
  }
  return tiles;
}
