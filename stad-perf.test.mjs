import test from 'node:test';
import assert from 'node:assert/strict';
import {createFrameMeter,summarizeFrames} from './dist/stad-perf.js';
test('frame report shows median, nearest-rank p95, and >50 ms outliers',()=>{
 const result=summarizeFrames([16,17,15,100,20,18,16,17,16,16]);
 assert.equal(result.count,10);assert.equal(result.medianMs,16.5);assert.equal(result.p95Ms,100);assert.equal(result.outliers,1);assert.equal(result.maxMs,100);
});
test('measurement separates walking and turning and resets without retained samples',()=>{
 const meter=createFrameMeter({capacity:4});meter.record(16,'lopen');meter.record(24,'draaien');meter.record(54,'lopen');
 let report=meter.report();assert.equal(report.all.count,3);assert.equal(report.all.outliers,1);assert.equal(report.phases.lopen.count,2);assert.equal(report.phases.draaien.medianMs,24);
 meter.reset();report=meter.report();assert.equal(report.all.count,0);assert.equal(report.all.p95Ms,null);
});
test('measurement buffer stays bounded for longer fixed routes',()=>{
 const meter=createFrameMeter({capacity:3});[10,20,30,40].forEach(n=>meter.record(n));
 assert.equal(meter.report().all.count,3);assert.equal(meter.report().all.medianMs,30);
});
