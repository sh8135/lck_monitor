"use client";

import {useState} from "react";
import {teams,standings,rankHistory} from "../lib/league-data";

const positions=(count:number)=>Array.from({length:count},(_,index)=>count===1?306:54+index*504/(count-1));
export default function RankChart({week}:{week:number}){
 const [chosen,setChosen]=useState<string[]|null>(null);
 const active=chosen??standings(week).slice(0,5).map(row=>row.team.id);
 const xs=positions(week);
 return <div className="rankChart">
   <div className="rankChartControls"><div className="rankChartLegend" role="group" aria-label="순위 그래프에 표시할 팀">{teams.map(team=><button key={team.id} aria-pressed={active.includes(team.id)} onClick={()=>setChosen(active.includes(team.id)?active.filter(id=>id!==team.id):[...active,team.id])}><i style={{background:team.color}}/>{team.id}</button>)}</div><button className="resetBtn" onClick={()=>setChosen(null)}>상위 5팀</button></div>
   <svg role="img" aria-label="주차별 누적 순위 꺾은선 그래프. 상세 수치는 아래 표 참고." viewBox="0 0 610 292" className="rankPlot">
    {teams.map((_,i)=><g key={i}><line x1="54" x2="558" y1={20+i*27} y2={20+i*27} stroke="#39394d" strokeDasharray="3 4"/><text x="37" y={24+i*27} textAnchor="end" fill="#bbb9d0" fontSize="13">{i+1}위</text></g>)}
    {xs.map((x,i)=><text key={i} x={x} y="284" textAnchor="middle" fill="#bbb9d0" fontSize="13">{i+1}주</text>)}
    {teams.filter(t=>active.includes(t.id)).map(t=>{const history=rankHistory(t.id,week);return <g key={t.id}><polyline points={history.map((rank,i)=>`${xs[i]},${20+(rank-1)*27}`).join(" ")} fill="none" stroke={t.color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>{history.map((rank,i)=><circle key={i} cx={xs[i]} cy={20+(rank-1)*27} r="4.5" fill={t.color} stroke="#202034" strokeWidth="1.5"><title>{t.id} {i+1}주차 {rank}위</title></circle>)}</g>})}
   </svg>
   {!active.length&&<p className="rankChartEmpty">비교할 팀을 선택하세요.</p>}
 </div>;
}
