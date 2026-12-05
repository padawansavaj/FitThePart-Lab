import assert from 'node:assert/strict';
import {processTrack,rawTrack,verified,metrics} from './safeguards.mjs';
const f=(t,x=.2,v=1)=>({t,points:Array.from({length:33},(_,i)=>({x:i===15?x:.1+i*.005,y:.2+i*.01,z:0,visibility:i===15?v:1}))});
const frames=[f(0,.2),f(100,.22),f(200,.24,0),f(400,.24,0),f(700,.24,0),f(800,.23),f(900,.22),f(1000,.21)];
let p=processTrack(frames,'prediction');assert.equal(p[2].points[15].state,'predicted');assert.equal(p[3].points[15].state,'lost');assert.equal(verified(p[2]),false);assert.equal(p[5].points[15].state,'recovering');assert.equal(p[7].points[15].state,'observed');
p=processTrack(frames,'persistence');assert.equal(p[3].points[15].state,'persisted');assert.equal(p[4].points[15].state,'lost');assert.equal(p[2].points[15].x,.22);assert.equal(verified(p[3]),false);
p=processTrack([f(0),f(100,1)],'validation');assert.equal(p[1].points[15].state,'suspicious');assert.equal(verified(p[1]),false);assert.equal(verified(rawTrack([f(0)] )[0]),true);assert.equal(verified(rawTrack([{t:0,points:[]}])[0]),false);assert.equal(metrics(rawTrack([])).final,false);console.log('13 assertions passed');
