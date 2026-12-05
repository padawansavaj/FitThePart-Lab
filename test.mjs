import assert from 'node:assert/strict';
import {processTrack,rawTrack,verified,metrics,deadlineOK,timingStats,required} from './safeguards.mjs';
let count=0;function eq(a,b){assert.equal(a,b);count++;}
const f=(t,x=.2,v=1)=>({t,deadlineValid:deadlineOK(t),points:Array.from({length:33},(_,i)=>({x:i===15?x:.1+i*.005,y:.2+i*.01,z:0,visibility:i===15?v:1})),world:Array.from({length:33},(_,i)=>({x:i*.04,y:i*.01,z:0}))});
const frames=[f(0,.2),f(100,.22),f(200,.24,0),f(400,.24,0),f(700,.24,0),f(800,.23),f(900,.22),f(1000,.21)];
let p=processTrack(frames,'prediction');eq(p[2].points[15].state,'predicted');eq(p[3].points[15].state,'lost');eq(verified(p[2]),false);eq(p[5].points[15].state,'recovering');eq(p[7].points[15].state,'observed');
p=processTrack(frames,'persistence');eq(p[3].points[15].state,'persisted');eq(p[4].points[15].state,'lost');eq(p[2].points[15].x,.22);eq(verified(p[3]),false);
let bad=f(100);bad.world[15].x+=.5;p=processTrack([f(0),bad],'validation');eq(p[1].points[15].state,'suspicious');eq(verified(p[1]),false);eq(verified(rawTrack([f(0)])[0]),true);eq(verified(rawTrack([{t:0,points:[]}])[0]),false);eq(metrics(rawTrack([])).final,false);
let moved=f(100);moved.points=moved.points.map(q=>({...q,x:q.x*1.25+.1,y:q.y*1.25}));eq(verified(processTrack([f(0),moved],'validation')[1]),true);
const shift=Array.from({length:13},(_,i)=>{let q=f(i*100);if(i)q.world[15].x+=.3;return q;});p=processTrack(shift,'validation');eq(p[1].points[15].reason,'world_length_change');eq(p[8].points[15].state,'recovering');eq(p[12].points[15].state,'observed');
let invalid=f(3000);invalid.points[15].x=NaN;eq(verified(rawTrack([invalid])[0]),false);eq(metrics(rawTrack([invalid])).reasons.nonfinite,1);eq(metrics(rawTrack([invalid])).byLandmark['left wrist'].nonfinite,1);
let foot=f(3000);foot.points[31].visibility=.1;eq(metrics(rawTrack([foot])).final,false);eq(required.length,17);
let out=f(3000);out.points[32].x=1.1;eq(metrics(rawTrack([out])).reasons.outside_frame,1);
let missing=f(3000);missing.world=[];eq(processTrack([missing],'validation')[0].points[15].reason,'world_segment_unavailable');eq(metrics(processTrack([missing],'combined')).final,false);
eq(metrics(rawTrack([f(2999)])).final,false);eq(metrics(rawTrack([f(3000)])).final,true);eq(metrics(rawTrack([f(3150)])).final,true);eq(metrics(rawTrack([f(3151)])).final,false);eq(deadlineOK(NaN),false);
eq(timingStats([10,20,30]).mean,20);eq(timingStats([10,20,30]).p95,30);eq(timingStats([]),null);
let stopped=f(3000);stopped.points[15].visibility=0;p=processTrack([f(2800),f(2900),stopped],'combined');eq(metrics(p).final,false);eq(metrics(p).estimated>0,true);
console.log(`${count} synthetic assertions passed`);
