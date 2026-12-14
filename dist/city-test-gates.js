export const GATE_TEST_KEY='sleutelstad:preview:wijkpoorten';
export const allowTestGateSetting=hostname=>['127.0.0.1','localhost','[::1]','::1'].includes(hostname);
export const testGateApproach=({enabled,x,z})=>enabled===true&&Math.abs(x)<4.2&&z>=-19.10&&z<=-15.15;
export const testGateIsPassable=(earned,temporary)=>earned===true||temporary===true;
