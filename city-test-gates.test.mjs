import test from 'node:test';
import assert from 'node:assert/strict';
import {allowTestGateSetting,testGateApproach,testGateIsPassable} from './dist/city-test-gates.js';

test('only loopback addresses can use the test switch',()=>{
 for(const hostname of ['127.0.0.1','localhost','[::1]','::1'])assert.equal(allowTestGateSetting(hostname),true);
 for(const hostname of ['sleutelstad.netlify.app','localhost.example.com','192.168.1.3',''])assert.equal(allowTestGateSetting(hostname),false);
});
test('switch opens near the gate without replacing saved progress',()=>{
 const original=Object.freeze({open:false,keys:0,score:61});
 assert.equal(testGateApproach({enabled:false,x:0,z:-17}),false);
 assert.equal(testGateApproach({enabled:true,x:0,z:-12}),false);
 assert.equal(testGateApproach({enabled:true,x:10,z:-17}),false);
 assert.equal(testGateApproach({enabled:true,x:0,z:-17}),true);
 assert.equal(testGateIsPassable(original.open,true),true);
 assert.equal(testGateIsPassable(original.open,false),false);
 assert.equal(testGateIsPassable(true,false),true);
 assert.deepEqual(original,{open:false,keys:0,score:61});
});
