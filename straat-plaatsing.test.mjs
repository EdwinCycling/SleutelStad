import test from 'node:test';
import assert from 'node:assert/strict';
import {layout} from './dist/straat-plan.js';

for (const market of [true,false]) {
  test(`${market?'Marktsteeg':'Geveltuinen'}: lantaarnpalen houden de deur en treden vrij`,()=>{
    const items=layout(market);
    const doors=items.filter(item=>item.id==='deur');
    const lights=items.filter(item=>item.id==='lantaarn');
    assert.ok(doors.length>0&&lights.length>0);
    for(const door of doors) for(const lamp of lights) {
      const dx=lamp.x-door.x,dz=lamp.z-door.z;
      const front=dx*Math.sin(door.yaw)+dz*Math.cos(door.yaw);
      const side=dx*Math.cos(door.yaw)-dz*Math.sin(door.yaw);
      assert.ok(front<=0||front>=1.65||Math.abs(side)>=1.25,
        `deur op x=${door.x}, z=${door.z}: lantaarn ${side.toFixed(2)}m zijwaarts, ${front.toFixed(2)}m ervoor`);
    }
  });
}
