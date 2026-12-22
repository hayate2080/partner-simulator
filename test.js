const assert=require('node:assert/strict'), L=require('./life-engine');
let actions=0,events=0,days=0,restores=0,year=0,reports=0,buys=0;
for(let seed=1;seed<=60;seed++){
 let s=L.initial(seed);
 for(let i=0;i<2100&&s.day<370;i++){
  assert(L.valid(s));assert(s.food>=0&&s.food<=12);
  if(s.report){assert(L.clearReport(s));reports++;continue}
  if(s.pending){assert(L.resolve(s,(i+seed)%3));events++;continue}
  const options=L.actions(s).filter(a=>!a.reason);assert(options.length,'no action '+JSON.stringify(s));
  let a=options[(i+seed*7)%options.length];
  if(seed%4===0){a=options.find(a=>a.id==='work')||options.find(a=>a.id==='rest'&&s.energy<40)||options.find(a=>a.id==='chore'&&s.chores>48)||options.find(a=>a.id==='grocery'&&s.food<2)||options.find(a=>a.with&&s.promise?.day===s.day&&s.promise.slot===s.slot)||a}
  const prev=s.day;assert(L.act(s,a.id));actions++;
  if(prev!==s.day)days++;
  if(i%31===0){s=JSON.parse(JSON.stringify(s));assert(L.valid(s));restores++}
  if(i%79===0&&!s.pending&&!s.report){const f=L.furniture.find(f=>!s.owned.includes(f.id)&&s.money>=f.cost);if(f){assert(L.buy(s,f.id));assert(!L.buy(s,f.id));buys++}}
 }
 assert(s.day>=366,'Could not reach anniversary');assert(s.ending?.day===365);year++;
}
const s=L.initial(5);assert(!L.act(s,'dateTrip'));assert(!L.buy(s,'not-real'));s.slot=1;assert(!L.act(s,'hobby'));assert(L.act(s,'work'));assert.equal(s.slot,2);
const p=L.initial(9);p.day=6;p.slot=1;p.plan=['home','free','free','home'];p.promise={day:6,slot:1};assert(L.act(p,'dateCafe'));assert.equal(p.fulfilled,1);assert.equal(p.promise,null);
console.log({actions,events,days,restores,year,reports,buys});
