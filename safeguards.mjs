// NotPopular — experimental, target-independent temporal safeguards.
export const required=[0,11,12,13,14,15,16,23,24,25,26,27,28];
const parents={13:11,14:12,15:13,16:14,25:23,26:24,27:25,28:26};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
export function processTrack(frames,mode){
 const history=Array.from({length:33},()=>[]), lengths={}, recovery=Array(33).fill(3);
 const validation=mode==='validation'||mode==='combined', persistence=mode==='persistence'||mode==='combined', prediction=mode==='prediction'||mode==='combined';
 return frames.map(({t,points})=>{
  const out=Array.from({length:33},(_,i)=>{
   const p=points?.[i], h=history[i]; while(h.length&&t-h[0].t>2000)h.shift();
   const last=h.at(-1), prev=h.at(-2), parent=points?.[parents[i]];
   let ok=!!p&&[p.x,p.y,p.z].every(Number.isFinite)&&(p.visibility??0)>=.8;
   let suspicious=false;
   if(ok&&validation&&parent&&(parent.visibility??0)>=.8){const len=dist(p,parent); const old=lengths[i]; if(old&&Math.abs(len-old)/old>.15){ok=false;suspicious=true;}else lengths[i]=old?old*.9+len*.1:len;}
   if(ok&&validation&&last&&t-last.t<=250&&dist(p,last)>.35){ok=false;suspicious=true;}
   if(ok){recovery[i]++; h.push({...p,t});return {...p,state:recovery[i]>=3?'observed':'recovering',confidence:p.visibility};}
   recovery[i]=0; const age=last?t-last.t:Infinity;
   if(last&&prediction&&prev&&age<=250&&last.t>prev.t){const dt=last.t-prev.t, factor=age/dt*(1-age/500);return {...last,x:last.x+(last.x-prev.x)*factor,y:last.y+(last.y-prev.y)*factor,z:last.z+(last.z-prev.z)*factor,state:'predicted',confidence:last.visibility*(1-age/250)};}
   if(last&&persistence&&age<=500)return {...last,state:'persisted',confidence:last.visibility*(1-age/500)};
   return p?{...p,state:suspicious?'suspicious':'lost',confidence:0}:null;
  }); return {t,points:out};
 });
}
export function verified(frame){return required.every(i=>frame?.points?.[i]?.state==='observed');}
export function rawTrack(frames){return frames.map(f=>({t:f.t,points:Array.from({length:33},(_,i)=>{const p=f.points?.[i];return p?{...p,state:(p.visibility??0)>=.8?'observed':'lost',confidence:p.visibility}:null;})}));}
export function metrics(frames){let observed=0,estimated=0,total=0,ready=0; for(const f of frames){if(verified(f))ready++;for(const i of required){total++;const s=f.points[i]?.state;if(s==='observed')observed++;if(s==='predicted'||s==='persisted')estimated++;}}return {observed:100*observed/(total||1),estimated:100*estimated/(total||1),ready,final:verified(frames.at(-1))};}
