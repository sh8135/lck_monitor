"use client";
import {useState} from "react";
import Link from "next/link";
import {Zap,Trophy,Clock,Swords,Shield,Users,Map,BarChart3} from "lucide-react";
const paths=["","matches","teams","players","analytics","draft","archive"];
const labels=["대시보드","경기 일정","팀 분석","선수 분석","데이터랩","밴픽 분석","아카이브"];
const teams=["GEN","T1","HLE","DK","KT","DNF","BRO","NS","DRX","FOX"];
const colors=["#ffcf68","#ff5177","#ffa05d","#ac9aff","#43cdc4","#608bff","#75cb83","#fa6464","#91aaff","#ffc153"];
const trend=[[80,70,65,72,80],[45,60,55,70,75],[40,55,70,60,65],[60,50,55,45,50],[35,45,50,55,60]];
export default function Home(){
 const [tab,set]=useState(0);
 const [focus,pick]=useState(-1);
 const [game,next]=useState(0);
 const duo=[[1,0],[2,4],[3,8]][game];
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
 <header><strong style={{fontSize:21}}>◢ LCK MONITOR</strong><nav>{paths.map((p,i)=><Link key={p} href={"/"+p}>{labels[i]}</Link>)}</nav><small>DEMO · 예시 데이터</small></header>
 <main>
 <article className="hero col-span-6"><Zap size={40}/><h1>2026 LCK</h1><p>정규 시즌 · 시즌 대시보드</p></article>
 <article className="col-span-3"><h2>다음 경기 <button aria-label="다음 대진" onClick={()=>next((game+1)%3)}>›</button></h2><div className="text-center">WEEK 03 · {17+game}:00 KST</div><div className="row" style={{fontSize:20,marginTop:25}}>{badge(duo[0])}<small>VS</small>{badge(duo[1])}</div></article>
 <article className="col-span-3"><h2>리그 현황</h2>{["정규 시즌|3주 차","패치 버전|26.03","총 경기 수|25 / 90"].map(s=><div className="row" key={s}><small>{s.split("|")[0]}</small>{s.split("|")[1]}</div>)}</article>
 <article className="col-span-3"><h2>리그 순위 <small>매치 기준</small></h2>{teams.map((t,i)=>{const w=[5,4,4,3,3,2,2,1,1,0][i];return <div key={t} className="row"><small>{i+1}</small>{badge(i)}<span>{w}승 {5-w}패</span><small>{w*20}%</small></div>})}</article>
 <div className="mid col-span-6">{[Trophy,Clock,Swords,Shield].map((Icon,i)=><article className="stat" key={i}><Icon color="#a397ff"/><small>{["경기 수","평균 세트 시간","블루 승률","레드 승률"][i]}</small><strong className="text-xl">{["25","32:17","53.1%","46.9%"][i]}</strong></article>)}
 <article className="col-span-4"><h2>팀별 승률 추이 <small>최근 5주</small></h2><div className="tabs">{trend.map((_,i)=><button key={i} style={{color:colors[i]}} aria-pressed={focus===i} onClick={()=>pick(i===focus?-1:i)}>{teams[i]}</button>)}</div>
 <svg viewBox="0 0 460 260" width="100%" aria-label="주간 승률 예시">{[0,25,50,75,100].map(v=><g key={v}><text x="0" y={225-v*2} fill="#aaaac4" fontSize="13">{v}%</text><path d={"M45 "+(220-v*2)+"h400"} stroke="#38384b"/></g>)}{trend.map((a,i)=><g key={i}><text x={45+i*96} y="250" fill="#aaaac4">{i+1}주</text><polyline points={a.map((v,j)=>(50+j*96)+","+(220-v*2)).join(" ")} fill="none" stroke={colors[i]} strokeWidth="3" opacity={focus===-1||focus===i?1:.12}/></g>)}</svg></article>
 <article className="col-span-4"><h2>메타 현황</h2><div className="tabs">{["픽률","밴율","승률"].map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>set(i)}>{t} TOP</button>)}</div>{[["요네","아지르","바루스","스카너","럼블"],["럼블","요네","아리","바이","애쉬"],["아리","바루스","바이","요네","아지르"]][tab].map((n,i)=><div className="row" key={n}><small>0{i+1}</small>{n}<strong>{[43,72,65][tab]-i*3}%</strong></div>)}</article></div>
 <article className="col-span-3"><h2>최근 경기 결과<Link href="/matches"><small>전체 보기 ›</small></Link></h2>{[[0,3],[2,4],[1,8],[7,6],[5,9]].map(([a,b],i)=><div key={a} style={{marginBottom:18}}><small>정규 시즌 · MATCH {25-i}</small><div className="row">{badge(a)}<strong>{i===3?"1 : 2":i%2?"2 : 1":"2 : 0"}</strong>{badge(b)}</div></div>)}</article>
 <div className="links col-span-12">{[Shield,Users,Map,Swords,BarChart3].map((Icon,i)=>{const k=[2,3,1,5,4][i];return <Link className="tile" key={k} href={"/"+paths[k]}><Icon/>{labels[k]} ›</Link>})}</div>
 </main></div>
}
