"use client";

import {useEffect,useMemo,useState} from "react";
import {CalendarDays,RotateCcw,ChevronLeft,ChevronRight,ChevronDown} from "lucide-react";
import {useResultVisibility} from "./use-result-visibility";
import {Panel,TeamBadge,Segments,Select,PageTitle,IconButton} from "./components";
import {MatchDetails} from "./MatchDetails";
import {teams,matches,completedMatches,upcomingMatches,dateLabel,filterScheduleMatches,monthBounds,shiftMonth,parseScheduleQuery,type Match} from "../lib/league-data";

const selectTeams=[{value:"all",label:"전체 팀"},...teams.map(t=>({value:t.id,label:t.id}))];
const weekOptions=[{value:"all",label:"전체 주차"},...[...new Set(matches.map(m=>m.week))].map(w=>({value:String(w),label:`${w}주차`}))];
const bounds=monthBounds();
const defaultMonth=(upcomingMatches[0]??matches[0])?.date.slice(0,7)??bounds.first;
const defaultMatch=upcomingMatches[0]?.id??"";
function ScheduleRow({match,hidden,selected,onSelect}:{match:Match;hidden:boolean;selected:boolean;onSelect:()=>void}){
 return <button type="button" className={`scheduleRow ${selected?"selected":""}`} aria-pressed={selected} aria-label={`${dateLabel(match.date)} ${match.time} ${match.home} 대 ${match.away} ${match.status==="completed"?(hidden?"결과 숨김":match.scores?.join(" 대 ")??"종료"):"예정"} 경기 상세`} onClick={onSelect}>
  <span className="matchTime">{match.time}<small>BO3</small></span><TeamBadge id={match.home}/><strong className="matchScore">{hidden?"VS":match.scores?.join(" : ")??"VS"}</strong><TeamBadge id={match.away}/>
  <span className={`status ${match.status}`}>{match.status==="completed"?"종료":"예정"}</span><ChevronDown className="scheduleChevron" size={17}/>
 </button>;
}
export default function Schedule(){
 const [hide,H]=useResultVisibility();
 const [team,setTeam]=useState("all"),[status,setStatus]=useState("all"),[week,setWeek]=useState("all"),[mode,setMode]=useState("calendar"),[day,setDay]=useState(""),[month,setMonth]=useState(defaultMonth),[selectedId,setSelectedId]=useState(defaultMatch);
 function clearQuery(){
   if(window.location.search)window.history.replaceState(null,"",window.location.pathname);
 }
 useEffect(()=>{
   const read=()=>{
     const selection=parseScheduleQuery(location.search);
     setTeam(selection.team);setStatus("all");setWeek("all");
     if(selection.match){setMonth(selection.match.date.slice(0,7));setDay(selection.match.date);setSelectedId(selection.match.id)}
     else {setMonth(defaultMonth);setDay("");setSelectedId(defaultMatch)}
   };
   const select=(event:Event)=>{const id=(event as CustomEvent<string>).detail;if(teams.some(t=>t.id===id)){setTeam(id);setStatus("all");setWeek("all");setDay("");setSelectedId("");setMonth(defaultMonth)}};
   read();window.addEventListener("popstate",read);window.addEventListener("lck-team-filter",select);
   return ()=>{window.removeEventListener("popstate",read);window.removeEventListener("lck-team-filter",select)};
 },[]);
 const filtered=useMemo(()=>filterScheduleMatches({team,status,week}),[team,status,week]);
 const list=useMemo(()=>filterScheduleMatches({month:mode==="calendar"?month:undefined,day:mode==="calendar"?day:undefined},filtered),[filtered,mode,month,day]);
 const groups=[...new Set(list.map(m=>m.date))];
 const selected=list.find(m=>m.id===selectedId)??list[0];
 const [year,monthNum]=month.split("-").map(Number);
 const days=new Date(Date.UTC(year,monthNum,0)).getUTCDate(),first=new Date(Date.UTC(year,monthNum-1,1)).getUTCDay();
 function changeFilters(){clearQuery();setDay("");setSelectedId("")}
 function reset(){setTeam("all");setStatus("all");setWeek("all");setDay("");setMonth(defaultMonth);setSelectedId(defaultMatch);clearQuery()}
 function changeMonth(offset:number){const value=shiftMonth(month,offset);if(value<bounds.first||value>bounds.last)return;setMonth(value);changeFilters()}
 function selectWeek(value:string){setWeek(value);changeFilters();if(value!=="all"){const game=matches.find(m=>m.week===Number(value));if(game)setMonth(game.date.slice(0,7))}}
 function chooseMatch(match:Match){setSelectedId(match.id);const url=new URL(window.location.href);url.searchParams.set("match",match.id);url.searchParams.delete("team");window.history.replaceState(null,"",url.pathname+url.search)}
 return <>
  <PageTitle title="경기 일정" subtitle="정규 시즌 경기 일정 및 세트별 결과 · 한국 시간(KST)" icon={<CalendarDays size={52}/>}/>
  <div className="scheduleSummary">{[{label:"전체 경기",n:matches.length},{label:"종료 경기",n:completedMatches.length},{label:"예정 경기",n:upcomingMatches.length},{label:"시즌 진행률",n:Math.round(completedMatches.length/matches.length*100)+"%"}].map(s=><div className="summaryTile" key={s.label}><span>{s.label}</span><strong>{s.n}</strong></div>)}</div>
  <Panel title="경기 목록" action={<Segments label="일정 보기 방식" value={mode} onChange={v=>{setMode(v);changeFilters()}} options={[{label:"목록",value:"list"},{label:"달력",value:"calendar"}]}/>}>
   <div className="scheduleTools"><div className="filterFields">
    <Select label="팀 필터" value={team} onChange={v=>{setTeam(v);changeFilters()}} options={selectTeams}/>
    <Select label="경기 상태" value={status} onChange={v=>{setStatus(v);changeFilters()}} options={[{value:"all",label:"전체 상태"},{value:"scheduled",label:"예정"},{value:"completed",label:"종료"}]}/>
    <Select label="경기 주차" value={week} onChange={selectWeek} options={weekOptions}/>
    <button className="resetBtn" onClick={reset}><RotateCcw size={15}/> 초기화</button>
   </div><label className="spoilerSwitch"><input type="checkbox" checked={hide} onChange={e=>H(e.target.checked)}/>경기 결과 숨기기</label></div>
   <div className={`scheduleWorkspace detailWorkspace ${mode==="calendar"?"withCalendar":""}`}>
    {mode==="calendar"&&<div className="calendar">
     <div className="calendarHeader"><IconButton label="이전 달" disabled={month<=bounds.first} onClick={()=>changeMonth(-1)}><ChevronLeft size={20}/></IconButton><h3>{year}년 {monthNum}월</h3><IconButton label="다음 달" disabled={month>=bounds.last} onClick={()=>changeMonth(1)}><ChevronRight size={20}/></IconButton></div>
     <div className="calendarGrid">{["일","월","화","수","목","금","토"].map(d=><div className="weekday" key={d}>{d}</div>)}{Array.from({length:first},(_,i)=><div className="calendarCell blank" key={"blank"+i}/>)}{Array.from({length:days},(_,i)=>{const d=`${month}-${String(i+1).padStart(2,"0")}`;const games=filtered.filter(m=>m.date===d);return <button key={d} className="calendarCell" aria-label={`${dateLabel(d)} · ${games.length}경기`} disabled={!games.length} aria-pressed={day===d} onClick={()=>{clearQuery();setDay(day===d?"":d);setSelectedId("")}}><span>{i+1}</span><span className="calendarDots" aria-hidden="true">{games.map(m=><i key={m.id} className={m.status}/>)}</span></button>})}</div>
     <div className="calendarKey"><span><i className="scheduled"/>예정</span><span><i className="completed"/>종료</span></div>
    </div>}
    <div className="scheduleList"><div className="listLabel"><span aria-live="polite">{day?dateLabel(day):mode==="calendar"?`${year}년 ${monthNum}월`:"전체 날짜"} · {list.length}경기</span>{day&&<button onClick={()=>{setDay("");setSelectedId("");clearQuery()}}>날짜 선택 해제</button>}</div>
     {!list.length&&<div className="noData">조건에 맞는 경기가 없습니다.</div>}
     {groups.map(date=><section className="matchDay" key={date}><h3><CalendarDays size={16}/>{dateLabel(date)}<span>{list.find(m=>m.date===date)!.week}주차</span></h3>{list.filter(m=>m.date===date).map(m=><div key={m.id}><ScheduleRow match={m} hidden={hide} selected={selected?.id===m.id} onSelect={()=>chooseMatch(m)}/>{selected?.id===m.id&&<div className="inlineMatchDetails"><MatchDetails key={m.id} match={m} hidden={hide}/></div>}</div>)}</section>)}
    </div>
    <aside className="desktopMatchDetails">{selected?<MatchDetails key={selected.id} match={selected} hidden={hide}/>:<div className="matchDetailsPanel matchDetailEmpty"><CalendarDays size={24}/><p>표시할 경기가 없습니다.</p></div>}</aside>
   </div>
  </Panel>
 </>;
}
