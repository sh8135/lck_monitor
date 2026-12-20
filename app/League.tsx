"use client";
import Link from "next/link";
import {useState} from "react";
export const names=["GEN","T1","HLE","DK","KT","DNF","BRO","NS","DRX","FOX"];
export const games=Array.from({length:20},(_,i)=>{
 const w=Math.floor(i/5),j=i%5;
 const a=j===0?9:(w+j)%9,b=(w+9-j)%9;
 return {a,b,w,date:"03."+String(2+w*7+Math.floor(j/2)).padStart(2,"0"),time:j%2?"19:30":"17:00",x:i%3?2:i%2,y:i%3?i%2:2}
});
export function Nav({page}:{page:string}){
 return <header style={{display:"block",padding:"18px 3%",background:"#101022",borderBottom:"1px solid #363451"}}>
 <div className="flex justify-between items-center"><Link href="/" className="font-bold text-xl">◢ LCK MONITOR</Link><small>DEMO · 예시 데이터</small></div>
 <div className="flex gap-6 overflow-x-auto whitespace-nowrap mt-4 pb-2">
 {["대시보드","경기 일정","리그 기록"].map((s,i)=>{const p=["","matches","league"][i];return <Link key={s} href={"/"+p} aria-current={page===p?"page":undefined} style={{color:page===p?"#c4afff":"#eee",borderBottom:page===p?"2px solid #a78bfa":"none"}}>{s}</Link>})}
 {["팀 분석","선수 분석","경기 분석","밴픽 분석","데이터랩","아카이브"].map(s=><span key={s} className="text-slate-400">{s} (공사중)</span>)}</div></header>
}
export default function League({page}:{page:string}){
 const [team,T]=useState("전체 팀"),[status,S]=useState("전체"),[week,W]=useState(3),[sort,F]=useState("매치 승");
 const [mode,M]=useState(false),[day,D]=useState("");
 const schedule=page==="matches";
 const rows=names.map((name,i)=>{
 let wins=0,loss=0,x=0,y=0;
 const form=games.filter(g=>g.w<week&&(g.a===i||g.b===i)).map(g=>{
 const [a,b]=g.a===i?[g.x,g.y]:[g.y,g.x];x+=a;y+=b;if(a>b)wins++;else loss++;return a>b?"승":"패"});
 return {name,wins,loss,x,y,form}
 }).sort((a,b)=>sort==="세트 득실"?b.x-b.y-a.x+a.y:b.wins-a.wins||b.x-b.y-a.x+a.y);
 const opts=(items:string[],v:string,set:(s:string)=>void,label:string)=><select aria-label={label} className="rounded-lg border border-violet-400/30 bg-[#22203e] p-2" value={v} onChange={e=>set(e.target.value)}>{items.map(t=><option key={t}>{t}</option>)}</select>;
 const filtered=games.filter(g=>(team==="전체 팀"||[names[g.a],names[g.b]].includes(team))&&(status==="전체"||status===(g.w===3?"예정":"종료")));
 const list=filtered.filter(g=>!day||g.date===day);
 return <div className="min-h-screen bg-[#0c0c19]"><Nav page={page}/><main className="max-w-6xl mx-auto p-5 md:p-10">
 <section className="rounded-2xl bg-gradient-to-r from-indigo-950 via-violet-950 to-[#16152c] p-7 mb-6"><small>2026 LCK　/　정규 시즌</small><h1 className="text-3xl font-bold my-3">{schedule?"경기 일정":"리그 기록"}</h1>{schedule?"3월 · 한국 시간(KST) · 3전 2선승제":"종료된 매치 기준 · "+week*5+"경기 집계"}</section>
 <div className="flex gap-3 flex-wrap mb-5">{schedule?<>{opts(["전체 팀",...names],team,T,"팀")}{opts(["전체","예정","종료"],status,S,"상태")}</>:<>{opts(["1주차","2주차","3주차"],week+"주차",s=>W(parseInt(s)),"누적 기준")}{opts(["매치 승","세트 득실"],sort,F,"정렬")}</>}</div>
 <button className="cursor-pointer rounded-lg bg-violet-500/20 px-4 py-2 mb-4 hover:bg-violet-500/40" aria-pressed={mode} onClick={()=>{M(!mode);D("")}}>{schedule?(mode?"목록 보기":"3월 달력 보기"):(mode?"순위표 보기":"상대 전적 보기")}</button>
 {schedule&&mode&&<section className="grid grid-cols-7 gap-1 mb-6 text-center">
 {Array.from("일월화수목금토").map(s=><small key={s}>{s}</small>)}
 {Array.from({length:31},(_,i)=>{
 const d="03."+String(i+1).padStart(2,"0"),n=filtered.filter(g=>g.date===d).length;
 return <button key={d} disabled={!n} aria-pressed={day===d} onClick={()=>D(day===d?"":d)} className="rounded-lg bg-violet-400/15 py-3 disabled:opacity-40 enabled:cursor-pointer enabled:hover:bg-violet-500/40 aria-pressed:bg-violet-600">{i+1}<small className="block text-xs">{n?n+"경기":"　"}</small></button>
 })}</section>}
 {schedule&&<div className="flex justify-between text-sm text-violet-300"><span aria-live="polite">{day||"전체 날짜"} · {list.length}경기</span><button className="cursor-pointer" onClick={()=>{D("");T("전체 팀");S("전체")}}>조건 초기화</button></div>}
 {schedule?<>{!list.length&&"조건에 맞는 경기가 없습니다."}{list.map((g,i)=><div key={g.date+g.time}>
 {list[i-1]?.date!==g.date&&<h2 className="mt-6 mb-2 font-bold text-violet-300">{g.date}　·　{g.w+1}주차</h2>}
 <details className="mb-2 rounded-xl bg-[#17172a] open:ring-1 open:ring-violet-400/50"><summary className="cursor-pointer hover:bg-violet-400/20 grid grid-cols-5 text-center items-center py-5 mb-2 rounded-xl bg-[#19192e] border border-white/10"><small>{g.time}</small><b>{names[g.a]}</b><strong className="text-lg">{g.w===3?"VS":g.x+" : "+g.y}</strong><b>{names[g.b]}</b><small className={g.w===3?"text-violet-300":"text-slate-400"}>{g.w===3?"예정":"종료"} ⌄</small></summary><div className="p-4 text-center text-sm text-violet-200">{g.w===3?"3전 2선승 · 경기 시작 전":Array.from({length:g.x+g.y},(_,k)=><span className="inline-block mx-3" key={k}>{k+1}세트 · {names[(k===1&&g.x+g.y===3)?(g.x>g.y?g.b:g.a):(g.x>g.y?g.a:g.b)]} 승</span>)}</div></details></div>)}</>:mode?<section className="overflow-auto"><p className="mb-3 text-sm text-slate-300">행 팀 기준 매치 승–패 · — 미대결</p><table className="w-full min-w-[730px] text-center"><thead><tr><th>팀</th>{names.map(t=><th key={t}>{t}</th>)}</tr></thead><tbody>{names.map((t,i)=><tr key={t}><th className="sticky left-0 bg-[#17172a] p-3">{t}</th>{names.map((u,j)=>{
 const pair=games.filter(g=>g.w<week&&((g.a===i&&g.b===j)||(g.b===i&&g.a===j)));
 const win=pair.filter(g=>(g.x>g.y?g.a:g.b)===i).length;
 return <td key={u} className={pair.length?(win?"bg-blue-500/25 text-blue-200":"bg-rose-500/20 text-rose-200"):"text-slate-500"}>{i===j?"×":pair.length?win+"–"+(pair.length-win):"—"}</td>
 })}</tr>)}</tbody></table></section>:<div className="overflow-auto rounded-xl bg-[#19192e]"><table className="w-full min-w-[660px] text-center"><thead className="bg-[#292647]"><tr>{["순번","팀","매치 승–패","승률","세트 승–패","득실","최근 결과"].map(s=><th className="p-4" key={s}>{s}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={r.name} className="border-t border-white/10 hover:bg-violet-400/10"><td className="p-4">{i+1}</td><th>{r.name}</th><td>{r.wins} – {r.loss}</td><td>{(100*r.wins/week).toFixed(1)}%</td><td>{r.x} – {r.y}</td><td>{r.x-r.y}</td><td>{r.form.map((s,j)=><span key={j} className={s==="승"?"text-teal-300 p-1":"text-rose-300 p-1"}>{s}</span>)}</td></tr>)}</tbody></table></div>}
 </main></div>
}