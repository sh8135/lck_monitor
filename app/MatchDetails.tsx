"use client";

import {useState} from "react";
import {CalendarDays,Clock3,Check,Link2,ChartNoAxesCombined,Info} from "lucide-react";
import {TeamBadge,Segments} from "./components";
import {type Match,season,dateLabel,durationLabel,matchSummary} from "../lib/league-data";

export function MatchDetails({match,hidden}:{match:Match;hidden:boolean}){
  const [tab,setTab]=useState("sets");
  const [copied,setCopied]=useState(false);
  const [copyFailed,setCopyFailed]=useState(false);
  const concealed=hidden&&match.status==="completed";
  const summary=concealed?null:matchSummary(match);
  const score=summary?match.scores!.join(" : "):"VS";
  async function copyLink(){
    const url=new URL("/matches",window.location.origin);
    url.searchParams.set("match",match.id);
    try{await navigator.clipboard.writeText(url.href);setCopied(true);setCopyFailed(false)}
    catch{setCopyFailed(true);setCopied(false)}
  }
  return <section className="matchDetailsPanel" aria-label="선택 경기 상세">
    <div className="matchDetailHeader"><h3>경기 상세 정보</h3><button className="detailLinkBtn" onClick={copyLink} aria-label="경기 상세 링크 복사">{copied?<Check size={16}/>:<Link2 size={16}/>}<span>{copied?"복사됨":"링크 복사"}</span></button></div>
    {copyFailed&&<div className="copyFallback"><label>경기 링크<input readOnly value={`${window.location.origin}/matches?match=${match.id}`} onFocus={e=>e.target.select()}/></label><small>주소를 직접 복사하세요.</small></div>}
    <div className="matchDetailHero">
      <span className="matchDetailStatus">{match.status==="completed"?"종료":"예정"} · {match.week}주차</span>
      <div className="matchDetailScore"><TeamBadge id={match.home} large/><strong>{score}</strong><TeamBadge id={match.away} large/></div>
      <div className="matchDetailDate"><CalendarDays size={14}/>{dateLabel(match.date)} <span>{match.time} KST</span></div>
    </div>
    <Segments label="경기 상세 보기" value={tab} onChange={setTab} options={[{label:"세트 요약",value:"sets"},{label:"경기 정보",value:"info"}]}/>
    {tab==="info"?<dl className="matchInfoList">
      <div><dt>시즌</dt><dd>{season.title}</dd></div>
      <div><dt>대전 방식</dt><dd>3전 2선승제 (BO3)</dd></div>
      <div><dt>진행 주차</dt><dd>{match.week}주차</dd></div>
      <div><dt>일정</dt><dd>{match.date} · {match.time} KST</dd></div>
      {summary&&<><div><dt>승리 팀</dt><dd>{summary.winner}</dd></div><div><dt>총 플레이 시간</dt><dd>{durationLabel(summary.total)}</dd></div><div><dt>평균 세트 시간</dt><dd>{durationLabel(summary.average)}</dd></div></>}
    </dl>:concealed?<div className="matchDetailEmpty"><Info size={22}/><p>경기 결과 숨기기가 켜져 있습니다.</p></div>:!summary?<div className="matchDetailEmpty"><Clock3 size={24}/><p>경기 종료 후 세트 기록이 표시됩니다.</p></div>:<>
      <div className="matchSetHeader"><span>세트</span><span>승리 팀</span><span>시간</span><span>승리 진영</span></div>
      <div className="matchSetList">{match.sets.map((set,index)=><div key={index}><span>{index+1}세트</span><TeamBadge id={set.winner}/><strong>{durationLabel(set.duration)}</strong><span className={set.side==="blue"?"blueText":"redText"}>{set.side==="blue"?"블루":"레드"}</span></div>)}</div>
      <div className="matchDetailStats"><div><span>총 세트</span><strong>{summary.sets}</strong></div><div><span>평균 세트 시간</span><strong>{durationLabel(summary.average)}</strong></div></div>
      <div className="matchSideSummary"><h4><ChartNoAxesCombined size={15}/> 승리 진영별 세트 수</h4>{summary.teamResults.map(row=><div key={row.id}><TeamBadge id={row.id}/><div className="sideTrack" aria-label={`${row.id} 블루 ${row.blueWins}승, 레드 ${row.redWins}승`}><i style={{width:`${row.blueWins/summary.sets*100}%`}}/><i style={{width:`${row.redWins/summary.sets*100}%`}}/></div><small className="blueText" title="블루 진영 승리 세트">{row.blueWins}</small><small className="redText" title="레드 진영 승리 세트">{row.redWins}</small></div>)}</div>
    </>}
    <p className="matchDataNote">밴픽 및 세부 경기 스탯은 실제 데이터 연동 후 제공됩니다.</p>
  </section>;
}
