"use client";
import {useEffect,useMemo,useState} from "react";
import {CalendarDays,CalendarRange,LayoutList,ChartNoAxesCombined,Table2,Grid3X3,RotateCcw,ChevronLeft,ChevronRight} from "lucide-react";
import {Nav,DemoNotice,Panel,TeamBadge,Segments,Select,MatchCard,PageTitle,IconButton} from "./components";
import {teams,matches,completedMatches,standings,finishedWeek,currentWeek,season,dateLabel,matchWinner} from "../lib/league-data";
const selectTeams=[{value:"all",label:"전체 팀"},...teams.map(t=>({value:t.id,label:t.id}))];
const weekOptions=[{value:"all",label:"전체 주차"},...Array.from({length:9},(_,i)=>({value:String(i+1),label:`${i+1}주차`}))];
function Schedule(){
 const [hide,H]=useState(false);
  const [team,setTeam]=useState("all"),[status,setStatus]=useState("all"),[week,setWeek]=useState("all"),[mode,setMode]=useState("list"),[day,setDay]=useState(""),[month,setMonth]=useState(2);
  useEffect(()=>{const read=()=>{const id=new URLSearchParams(location.search).get("team");if(id&&teams.some(t=>t.id===id))setTeam(id);else setTeam("all")};const select=(event:Event)=>{const id=(event as CustomEvent<string>).detail;if(teams.some(t=>t.id===id)){setTeam(id);setDay("")}};read();window.addEventListener("popstate",read);window.addEventListener("lck-team-filter",select);return ()=>{window.removeEventListener("popstate",read);window.removeEventListener("lck-team-filter",select)}},[]);
  const filtered=useMemo(()=>matches.filter(m=>(team==="all"||m.home===team||m.away===team)&&(status==="all"||m.status===status)&&(week==="all"||m.week===+week)),[team,status,week]);
  const list=filtered.filter(m=>!day||m.date===day);
  const groups=[...new Set(list.map(m=>m.date))];
  const days=new Date(Date.UTC(2026,month+1,0)).getUTCDate(),first=new Date(Date.UTC(2026,month,1)).getUTCDay();
  function reset(){setTeam("all");setStatus("all");setWeek("all");setDay("");setMonth(2)}
  return <><PageTitle title="경기 일정" subtitle="정규 시즌 경기 일정 및 세트별 결과 · 한국 시간(KST)" icon={<CalendarDays size={52}/>}/>
  <div className="scheduleSummary">{[{label:"전체 경기",n:matches.length},{label:"종료 경기",n:completedMatches.length},{label:"예정 경기",n:matches.length-completedMatches.length},{label:"시즌 진행률",n:Math.round(completedMatches.length/matches.length*100)+"%"}].map(s=><div className="summaryTile" key={s.label}><span>{s.label}</span><strong>{s.n}</strong></div>)}</div>
  <Panel title="경기 목록" action={<Segments label="일정 보기 방식" value={mode} onChange={v=>{setMode(v);setDay("")}} options={[{label:"목록",value:"list"},{label:"달력",value:"calendar"}]}/>}>
   <label className="flex gap-2 p-3"><input type="checkbox" checked={hide} onChange={e=>H(e.target.checked)}/>경기 결과 숨기기</label><div className="filterBar"><div className="filterFields"><Select label="팀 필터" value={team} onChange={v=>{setTeam(v);setDay("")}} options={selectTeams}/><Select label="경기 상태" value={status} onChange={v=>{setStatus(v);setDay("")}} options={[{value:"all",label:"전체 상태"},{value:"scheduled",label:"예정"},{value:"completed",label:"종료"}]}/><Select label="경기 주차" value={week} onChange={v=>{setWeek(v);setDay("");if(v!=="all")setMonth(new Date(matches.find(m=>m.week===+v)!.date+"T00:00:00Z").getUTCMonth())}} options={weekOptions}/></div><button className="resetBtn" onClick={reset}><RotateCcw size={15}/> 초기화</button></div>
   {mode==="calendar"&&<div className="calendar"><div className="calendarHeader"><IconButton label="이전 달" disabled={month<=2} onClick={()=>{setMonth(v=>v-1);setDay("")}}><ChevronLeft size={20}/></IconButton><h3>2026년 {month+1}월</h3><IconButton label="다음 달" disabled={month>=4} onClick={()=>{setMonth(v=>v+1);setDay("")}}><ChevronRight size={20}/></IconButton></div><div className="calendarGrid">{["일","월","화","수","목","금","토"].map(d=><div className="weekday" key={d}>{d}</div>)}{Array.from({length:first},(_,i)=><div className="calendarCell blank" key={"blank"+i}/>)}{Array.from({length:days},(_,i)=>{const d=`2026-${String(month+1).padStart(2,"0")}-${String(i+1).padStart(2,"0")}`;const games=filtered.filter(m=>m.date===d);return <button key={d} className="calendarCell" disabled={!games.length} aria-pressed={day===d} onClick={()=>setDay(day===d?"":d)}><span>{i+1}</span>{games.map(m=><small key={m.id}>{m.home} · {m.away}</small>)}</button>})}</div></div>}
   <div className="listLabel"><span aria-live="polite">{day?dateLabel(day):"전체 날짜"} · {list.length}경기</span>{day&&<button onClick={()=>setDay("")}>날짜 선택 해제</button>}</div>
   {!list.length&&<div className="noData">조건에 맞는 경기가 없습니다.</div>}
   {groups.map(date=><section className="matchDay" key={date}><h3><CalendarDays size={16}/>{dateLabel(date)}<span>{list.find(m=>m.date===date)!.week}주차</span></h3>{list.filter(m=>m.date===date).map(m=>hide&&m.scores?<div key={m.id} className="flex flex-wrap items-center justify-center gap-4 border-b border-white/10 py-5"><time>{m.time}</time><TeamBadge id={m.home}/> VS <TeamBadge id={m.away}/><small>결과 숨김</small></div>:<MatchCard key={m.id} match={m}/>)}</section>)}
  </Panel></>
}
function Records(){
 const [week,setWeek]=useState(String(finishedWeek)),[sort,setSort]=useState("wins"),[mode,setMode]=useState("table");
 const rows=standings(+week);
 const ranks=new Map(rows.map((r,i)=>[r.team.id,i+1]));
 const sorted=[...rows].sort((a,b)=>sort==="sets"?b.diff-a.diff||b.wins-a.wins:sort==="rate"?b.rate-a.rate||b.diff-a.diff:(ranks.get(a.team.id)!-ranks.get(b.team.id)!));
 const played=completedMatches.filter(m=>m.week<=+week);
 return <><PageTitle title="리그 기록" subtitle="팀별 매치 및 세트 기록 · 선택한 주차까지 누적 집계" icon={<ChartNoAxesCombined size={52}/>}/>
 <div className="scheduleSummary">{[{label:"누적 경기",n:played.length},{label:"누적 세트",n:played.flatMap(m=>m.sets).length},{label:"선두 팀",n:rows[0].team.id},{label:"선두 팀 승률",n:rows[0].rate.toFixed(1)+"%"}].map(s=><div className="summaryTile" key={s.label}><span>{s.label}</span><strong>{s.n}</strong></div>)}</div>
 <Panel title={mode==="table"?"리그 순위표":"팀 간 상대 전적"} action={<Segments label="리그 기록 보기" options={[{label:"순위표",value:"table"},{label:"상대 전적",value:"h2h"}]} value={mode} onChange={setMode}/>}>
 <div className="filterBar"><div className="filterFields"><Select label="누적 기준 주차" options={Array.from({length:finishedWeek},(_,i)=>({label:`${i+1}주차까지`,value:String(i+1)}))} value={week} onChange={setWeek}/>{mode==="table"&&<Select label="순위표 정렬" options={[{label:"리그 순위",value:"wins"},{label:"세트 득실순",value:"sets"},{label:"승률순",value:"rate"}]} value={sort} onChange={setSort}/>}</div><span className="muted">매치 승 → 세트 득실 → 세트 승 기준</span></div>
 {mode==="table"?<div className="tableScroll"><table className="recordTable"><thead><tr>{["순위","팀","경기","승","패","승률","세트 승","세트 패","득실","최근 경기"].map(t=><th key={t}>{t}</th>)}</tr></thead><tbody>{sorted.map(r=><tr key={r.team.id}><td><span className={`rankNum ${ranks.get(r.team.id)!<4?"topRank":""}`}>{ranks.get(r.team.id)}</span></td><td><TeamBadge id={r.team.id}/><small className="teamFullName">{r.team.name}</small></td><td>{r.played}</td><td>{r.wins}</td><td>{r.losses}</td><td><div className="winRate"><span className="rateBar"><i style={{width:r.rate+"%"}}/></span>{r.rate.toFixed(1)}%</div></td><td>{r.sw}</td><td>{r.sl}</td><td className={r.diff>0?"positive":r.diff<0?"negative":""}>{r.diff>0?"+":""}{r.diff}</td><td><div className="form">{r.form.map((s,i)=><span key={i} className={s==="승"?"win":"loss"}>{s}</span>)}</div></td></tr>)}</tbody></table></div>:<><p className="recordNote">행에 표시된 팀의 매치 승–패 기준 · — 미대결</p><div className="tableScroll"><table className="recordTable headToHead"><thead><tr><th>팀</th>{teams.map(t=><th key={t.id}>{t.id}</th>)}</tr></thead><tbody>{teams.map(t=><tr key={t.id}><th><TeamBadge id={t.id}/></th>{teams.map(u=>{const pair=played.filter(m=>(m.home===t.id&&m.away===u.id)||(m.home===u.id&&m.away===t.id));const w=pair.filter(m=>matchWinner(m)===t.id).length;return <td key={u.id} className={t.id===u.id?"self":!pair.length?"unplayed":w>pair.length-w?"headWin":"headLoss"}>{t.id===u.id?"×":pair.length?w+" – "+(pair.length-w):"—"}</td>})}</tr>)}</tbody></table></div></>}
 </Panel>
 <Panel title="진영별 승률과 연속 기록" action={<small>{week}주차까지</small>}>
 <div className="tableScroll"><table className="recordTable"><thead><tr>{["팀","블루 승률","레드 승률","현재 흐름","최장 연승","주차별 순위"].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{rows.map(({team})=>{
 const games=played.filter(m=>[m.home,m.away].includes(team.id));
 let run=0,best=0;
 for(const m of games){run=matchWinner(m)===team.id?Math.max(run,0)+1:Math.min(run,0)-1;best=Math.max(best,run)}
 return <tr key={team.id}><td><TeamBadge id={team.id}/></td>{["blue","red"].map(side=>{
 const sets=games.flatMap(m=>m.sets).filter(s=>(s.winner===team.id)===(s.side===side));
 const n=sets.filter(s=>s.winner===team.id).length;
 return <td key={side} style={{color:side==="blue"?"#89bcff":"#ffa1b3"}}>{sets.length?(100*n/sets.length).toFixed(1)+"%":"—"} <small>({n}/{sets.length})</small></td>
 })}<td>{run?Math.abs(run)+(run>0?"연승":"연패"):"—"}</td><td>{best}</td><td>{Array.from({length:+week},(_,i)=>standings(i+1).findIndex(r=>r.team.id===team.id)+1).join(" → ")}</td></tr>
 })}</tbody></table></div></Panel></>
}
export default function League({page}:{page:string}){return <><Nav page={page}/><main className="content detailPage"><DemoNotice/>{page==="/matches"?<Schedule/>:<Records/>}<footer className="footer"><span>LCK MONITOR</span><span>비공식 팬 프로젝트 · UI 데모</span></footer></main></>}
