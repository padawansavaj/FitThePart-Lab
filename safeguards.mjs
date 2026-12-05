// NotPopular — experimental, target-independent safeguards, v0.0.4.
export const required=[0,11,12,13,14,15,16,23,24,25,26,27,28,29,30,31,32];
export const names=['nose','left eye inner','left eye','left eye outer','right eye inner','right eye','right eye outer','left ear','right ear','mouth left','mouth right','left shoulder','right shoulder','left elbow','right elbow','left wrist','right wrist','left pinky','right pinky','left index','right index','left thumb','right thumb','left hip','right hip','left knee','right knee','left ankle','right ankle','left heel','right heel','left toe','right toe'];
const parents={13:11,14:12,15:13,16:14,25:23,26:24,27:25,28:26,29:27,30:28,31:27,32:28};
const finite=p=>!!p&&[p.x,p.y,p.z].every(Number.isFinite);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const reason=p=>!p?'missing':!finite(p)?'nonfinite':p.x<0||p.x>1||p.y<0||p.y>1?'outside_frame':!Number.isFinite(p.visibility)||p.visibility<.8?'low_visibility':null;
const close=(a,b,tol=.30)=>Math.abs(a-b)/Math.max(a,b,1e-6)<=tol;
export const deadlineOK=(t,deadline=3000,tolerance=150)=>Number.isFinite(t)&&t>=deadline&&t-deadline<=tolerance;
export function processTrack(frames,mode){
 const history=Array.from({length:33},()=>[]), refs={}, recovery=Array(33).fill(3);
 const validation=mode==='validation'||mode==='combined', persistence=mode==='persistence'||mode==='combined', prediction=mode==='prediction'||mode==='combined';
 return frames.map(({t,points,world,deadlineValid})=>{
  const out=Array.from({length:33},(_,i)=>{
   const p=points?.[i], h=history[i]; while(h.length&&t-h[0].t>2000)h.shift();
   const last=h.at(-1), prev=h.at(-2); let why=reason(p), note;
   if(!why&&validation&&i in parents){
    const pi=parents[i], w=world?.[i], wp=world?.[pi];
    if(reason(points?.[pi])||!finite(w)||!finite(wp))why='world_segment_unavailable';
    else {const len=dist(w,wp);let ref=refs[i];
     if(len<.005||len>1.5)why='implausible_world_length';
     else if(!ref){refs[i]={len,t,candidate:null};}
     else if(close(len,ref.len)){ref.len=.9*ref.len+.1*len;ref.t=t;ref.candidate=null;}
     else {why='world_length_change';const c=ref.candidate;ref.candidate=c&&t-c.t<=350&&close(len,c.len,.10)?{len:(c.len*c.n+len)/(c.n+1),n:c.n+1,t}:{len,n:1,t};
      if(t-ref.t>=750&&ref.candidate.n>=3){refs[i]={len:ref.candidate.len,t,candidate:null};why=null;note='world_reference_reacquired';recovery[i]=0;h.length=0;}
     }
    }
   }
   if(!why){recovery[i]++;h.push({...p,t});return {...p,state:recovery[i]>=3?'observed':'recovering',reason:recovery[i]>=3?'accepted':note??'recovery_confirmation',confidence:p.visibility};}
   recovery[i]=0;const age=last?t-last.t:Infinity;
   if(last&&prediction&&prev&&age>=0&&age<250&&last.t>prev.t){const dt=last.t-prev.t,factor=Math.min(age/dt,2)*(1-age/500);const q={...last,x:last.x+(last.x-prev.x)*factor,y:last.y+(last.y-prev.y)*factor,z:last.z+(last.z-prev.z)*factor};if(finite(q)&&q.x>=0&&q.x<=1&&q.y>=0&&q.y<=1)return {...q,state:'predicted',reason:why,confidence:last.visibility*(1-age/250)};}
   if(last&&persistence&&age>=0&&age<500)return {...last,state:'persisted',reason:why,confidence:last.visibility*(1-age/500)};
   return {...(finite(p)?p:{}),state:why==='world_length_change'||why==='implausible_world_length'?'suspicious':'lost',reason:why,confidence:0};
  });return {t,deadlineValid,points:out};
 });
}
export function verified(frame){return required.every(i=>{const p=frame?.points?.[i];return p?.state==='observed'&&!reason(p);});}
export function rawTrack(frames){return frames.map(f=>({t:f.t,deadlineValid:f.deadlineValid,points:Array.from({length:33},(_,i)=>{const p=f.points?.[i],why=reason(p);return {...(finite(p)?p:{}),state:why?'lost':'observed',reason:why??'accepted',confidence:why?0:p.visibility};})}));}
export function metrics(frames){let observed=0,estimated=0,total=0,ready=0;const reasons={},byLandmark={};for(const f of frames){if(verified(f))ready++;for(const i of required){total++;const p=f.points[i],s=p?.state,k=p?.reason??'missing';if(s==='observed')observed++;else{reasons[k]=(reasons[k]??0)+1;const b=byLandmark[names[i]]??={};b[k]=(b[k]??0)+1;}if(s==='predicted'||s==='persisted')estimated++;}}const final=frames.at(-1);return {observed:100*observed/(total||1),estimated:100*estimated/(total||1),ready,final:final?.deadlineValid===true&&verified(final),reasons,byLandmark};}
export function timingStats(values){if(!values.length)return null;const a=[...values].sort((x,y)=>x-y);return {count:a.length,mean:a.reduce((x,y)=>x+y,0)/a.length,median:(a[Math.floor((a.length-1)/2)]+a[Math.ceil((a.length-1)/2)])/2,p95:a[Math.ceil(.95*a.length)-1],max:a.at(-1)};}
