import { kasiTermsUtc, TERM_NAMES, solarToLunar, lunarToSolar } from '../src/engine/kasi-lunar.js';
import { yearMonthPillars, dayPillar, fourPillars } from '../src/engine/pillars.js';
import fs from 'node:fs';
const GAN='甲乙丙丁戊己庚辛壬癸', ZHI='子丑寅卯辰巳午未申酉戌亥', GK='갑을병정무기경신임계', ZK='자축인묘진사오미신유술해';
const ko=g=>GK[GAN.indexOf(g[0])]+ZK[ZHI.indexOf(g[1])];
const kst=ms=>new Date(ms+9*3600e3).toISOString().replace('T',' ').slice(0,16);
const out={};
for(const Y of [2026,2027,2028]){ const t=kasiTermsUtc(Y); out['terms'+Y]=t.map((ms,i)=>({name:TERM_NAMES[i],kst:kst(ms)})); }
// 2027 사주 월(절입 기준) 12개: 입춘부터
const t27=kasiTermsUtc(2027), t28=kasiTermsUtc(2028);
const jie=[]; for(let i=2;i<24;i+=2) jie.push({name:TERM_NAMES[i],ms:t27[i]}); jie.push({name:'소한',ms:t28[0]}); jie.push({name:'입춘',ms:t28[2]});
out.months2027=jie.slice(0,12).map((j,k)=>{ const p=yearMonthPillars(j.ms+3600e3); return {start:kst(j.ms),term:j.name,end:kst(jie[k+1].ms),year:p.year,yearKo:ko(p.year),month:p.month,monthKo:ko(p.month)}; });
out.year2027={ganji:'丁未',ko:'정미',ipchun:kst(t27[2]), prev: yearMonthPillars(t27[2]-60000).year, next: yearMonthPillars(t27[2]).year, seollal: lunarToSolar(2027,1,1,false), ipchun2028:kst(t28[2]), seollal2028: lunarToSolar(2028,1,1,false), ipchun2026:kst(kasiTermsUtc(2026)[2]), seollal2026: lunarToSolar(2026,1,1,false)};
out.sample=fourPillars({y:1990,mo:5,d:15,h:14,mi:30,hasTime:true}).pillars.map(ko);
out.dayToday=ko(dayPillar(2026,12,3));
fs.writeFileSync('content/facts.json',JSON.stringify(out,null,1));
console.log(JSON.stringify(out.year2027)); console.log(out.months2027.map(m=>`${m.monthKo} ${m.term} ${m.start}~${m.end}`).join('\n')); console.log(out.sample, out.dayToday);
