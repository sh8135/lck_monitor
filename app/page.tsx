"use client";
import {useState} from "react";
import Link from "next/link";
import {Zap,Trophy,Clock,Swords,Shield} from "lucide-react";
import {Nav,games} from "./League";
const teams=["GEN","T1","HLE","DK","KT","DNF","BRO","NS","DRX","FOX"];
const colors=["#ffcf68","#ff5177","#ffa05d","#ac9aff","#43cdc4","#608bff","#75cb83","#fa6464","#91aaff","#ffc153"];
const trend=teams.slice(0,5).map((_,i)=>[1,2,3].map(w=>100*games.filter(g=>g.w<w&&(g.x>g.y?g.a:g.b)===i).length/w));
export default function Home(){
 const [tab,set]=useState(0);
 const [focus,pick]=useState(-1);
 const [game,next]=useState(0);
 const duo=[games[15+game].a,games[15+game].b];
 const badge=(i:number)=><b style={{color:colors[i]}}>◈ {teams[i]}</b>;
 return <div className="monitor">
 <style>{`
 .monitor{background:#0c0c19;color:#efefff;min-height:100vh;font:14px/1.5 Arial,sans-serif;font-variant-numeric:tabular-nums}
 .monitor header,.monitor nav,.monitor h2,.monitor .row,.monitor .tabs{display:flex;align-items:center;justify-content:space-between;gap:12px}
 .monitor header{padding:17px 3%;border-bottom:1px solid #32314d;flex-wrap:wrap}
 .monitor nav{overflow:auto;gap:26px;white-space:nowrap}
 .monitor nav a:first-child,.monitor a:hover{color:#b4a5ff;text-decoration:underline;text-underline-offset:6px}
 .monitor main{max-width:1660px;margin:auto;padding:20px;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:16px}
 .monitor article,.monitor .tile{border:1px solid #333350;border-radius:15px;padding:20px;background:linear-gradient(130deg,#1e1e37,#131324);min-width:0}
 .monitor h2{font-size:18px;font-weight:bold;margin-bottom:16px}
 .monitor small{color:#b5b4d2}
 .monitor .hero{background:radial-gradient(ellipse at bottom,#6241bc66,transparent 70%),repeating-conic-gradient(from 45deg at 50% 140%,#272456 0deg,#13132d 12deg,#443782 14deg,#17152e 25deg);text-align:center;display:grid;place-content:center;justify-items:center}
 .monitor h1{font-size:clamp(26px,3vw,54px);font-weight:900;letter-spacing:-.05em;text-shadow:0 3px 16px #080821}
 .monitor .row{padding:8px 0;border-bottom:1px solid #ffffff0c}
 .monitor button{cursor:pointer;padding:5px 9px;border-radius:7px}
 .monitor button:hover,.monitor button[aria-pressed=true]{background:#534598}
 .monitor .mid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
 .monitor .stat{padding:14px;display:grid;gap:4px}
 .monitor .tile{padding:30px 18px;background:linear-gradient(145deg,#403179,#13132b 80%);font-size:18px;font-weight:bold}
 .monitor .tile svg{margin-bottom:22px;color:#beafff}
 .monitor .links{display:grid;grid-template-columns:repeat(5,1fr);gap:14px}
 @media(max-width:1100px){.monitor main>article{grid-column:span 6!important}.monitor main>.mid,.monitor main>.hero{grid-column:span 12!important}.monitor .links{grid-template-columns:repeat(3,1fr)}}
 @media(max-width:680px){.monitor main{padding:12px;gap:12px}.monitor main>article{grid-column:span 12!important}.monitor .mid,.monitor .links{grid-template-columns:repeat(2,minmax(0,1fr))}.monitor .mid>article:not(.stat){grid-column:span 2!important}.monitor header{display:grid;grid-template-columns:1fr auto}.monitor nav{grid-row:2;grid-column:span 2}.monitor .tabs{gap:1px}}
 `}</style>
 <Nav page=""/>
 <main>
 <article className="hero col-span-6" style={{minHeight:220}}><Zap size={40}/><h1>2026 LCK</h1><p>정규 시즌 · 3주차</p><Link href="/matches" className="mt-4 rounded-full border border-white/30 px-5 py-2 hover:bg-white/10">경기 일정 보기 →</Link></article>
 <article className="col-span-3"><h2>다음 경기 <button aria-label="이전 대진" onClick={()=>next((game+4)%5)}>‹</button><button aria-label="다음 대진" onClick={()=>next((game+1)%5)}>›</button></h2><div className="text-center">{games[15+game].date} · {games[15+game].time} KST</div><div className="row" style={{fontSize:20,marginTop:25}}>{badge(duo[0])}<small>VS</small>{badge(duo[1])}</div></article>
 <article className="col-span-3"><h2>리그 현황</h2>{["정규 시즌|3주 차","패치 버전|26.03","총 경기 수|15 / 20"].map(s=><div className="row" key={s}><small>{s.split("|")[0]}</small>{s.split("|")[1]}</div>)}</article>
 <article className="col-span-3"><h2>리그 순위 <Link href="/league">전체 기록 ›</Link></h2>{teams.map((t,i)=>({t,i,w:games.slice(0,15).filter(g=>(g.x>g.y?g.a:g.b)===i).length})).sort((a,b)=>b.w-a.w).map(({t,i,w},rank)=>{return <div key={t} className="row"><small>{rank+1}</small>{badge(i)}<span>{w}승 {3-w}패</span><small>{Math.round(w*100/3)}%</small></div>})}</article>
 <div className="mid col-span-6">{[Trophy,Clock,Swords,Shield].map((Icon,i)=><article className="stat" key={i}><Icon color="#a397ff"/><small>{["경기 수","평균 세트 시간","블루 승률","레드 승률"][i]}</small><strong className="text-xl">{["15","32:17","53.1%","46.9%"][i]}</strong></article>)}
 <article className="col-span-4"><h2>팀별 승률 추이 <small>누적 · 3주</small></h2><div className="tabs">{trend.map((_,i)=><button key={i} style={{color:colors[i]}} aria-pressed={focus===i} onClick={()=>pick(i===focus?-1:i)}>{teams[i]}</button>)}</div>
 <svg viewBox="0 0 460 260" width="100%" aria-label="주간 승률 예시">{[0,25,50,75,100].map(v=><g key={v}><text x="0" y={225-v*2} fill="#aaaac4" fontSize="13">{v}%</text><path d={"M45 "+(220-v*2)+"h400"} stroke="#38384b"/></g>)}{trend.map((a,i)=><g key={i}>{i<3&&<text x={45+i*192} y="250" fill="#aaaac4">{i+1}주</text>}<polyline points={a.map((v,j)=>(50+j*192)+","+(220-v*2)).join(" ")} fill="none" stroke={colors[i]} strokeWidth="3" opacity={focus===-1||focus===i?1:.12}/></g>)}</svg></article>
 <article className="col-span-4"><h2>메타 현황</h2><div className="tabs">{["픽률","밴율","승률"].map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>set(i)}>{t} TOP</button>)}</div>{[["요네","아지르","바루스","스카너","럼블"],["럼블","요네","아리","바이","애쉬"],["아리","바루스","바이","요네","아지르"]][tab].map((n,i)=><div className="row" key={n}><small>0{i+1}</small>{n}<strong>{[43,72,65][tab]-i*3}%</strong></div>)}</article></div>
 <article className="col-span-3"><h2>최근 경기 결과<Link href="/matches"><small>전체 보기 ›</small></Link></h2>{games.slice(10,15).reverse().map(({a,b,x,y},i)=><div key={a} style={{marginBottom:18}}><small>정규 시즌 · MATCH {15-i}</small><div className="row">{badge(a)}<strong>{x} : {y}</strong>{badge(b)}</div></div>)}</article>
 
 </main></div>
}
