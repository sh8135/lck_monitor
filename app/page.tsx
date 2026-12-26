"use client";
import {useState} from "react";
import {useResultVisibility} from "./use-result-visibility";
import Link from "next/link";
import {Trophy,Clock3,Swords,Shield,ChevronLeft,ChevronRight,ChartNoAxesCombined,CalendarDays} from "lucide-react";
import {Nav,DemoNotice,Panel,TeamBadge,Segments,LinkAction,IconButton,MatchCard,navItems} from "./components";
import {teams,standings,completedMatches,upcomingMatches,meta,stats,season,currentWeek,finishedWeek,dateLabel} from "../lib/league-data";
const rankings=standings();
const kpis=[{label:"경기 수",value:stats.matches,Icon:Trophy},{label:"평균 세트 시간",value:stats.avg,Icon:Clock3},{label:"블루 진영 승률",value:stats.blue+"%",Icon:Swords},{label:"레드 진영 승률",value:stats.red+"%",Icon:Shield}];
const chartTeams=rankings.slice(0,5);
const chartX=(i:number)=>64+i*(410/Math.max(1,finishedWeek-1));
function Trend(){
 const [focus,setFocus]=useState<string|null>(null);
 const [metric,setMetric]=useState("match");
 const series=chartTeams.map(r=>({id:r.team.id,color:r.team.color,values:Array.from({length:finishedWeek},(_,i)=>{const row=standings(i+1).find(s=>s.team.id===r.team.id)!;return metric==="match"?row.rate:row.sw+row.sl?row.sw/(row.sw+row.sl)*100:0})}));
 const [point,setPoint]=useState<number|null>(null);
 return <><div className="chartControls"><Segments label="승률 집계 기준" value={metric} onChange={setMetric} options={[{label:"매치 승률",value:"match"},{label:"세트 승률",value:"set"}]}/></div><div className="chartLegend">{series.map(s=><button key={s.id} aria-pressed={focus===s.id} onClick={()=>setFocus(focus===s.id?null:s.id)} style={{opacity:focus&&focus!==s.id?0.4:1}}><i style={{background:s.color}}/>{s.id}</button>)}</div>
 <div className="chartWrap"><svg role="img" aria-label={`상위 5개 팀의 주차별 누적 ${metric==="match"?"매치":"세트"} 승률 추이`} viewBox="0 0 510 195" preserveAspectRatio="none">
 {[0,25,50,75,100].map(v=><g key={v}><line x1="43" x2="495" y1={161-v*1.42} y2={161-v*1.42} stroke="#34354d" strokeDasharray="2 3"/><text x="2" y={165-v*1.42} fill="#9295b5" fontSize="12">{v}%</text></g>)}
 {Array.from({length:finishedWeek},(_,i)=><g key={i}><text x={chartX(i)} y="186" fill="#a4a5bf" textAnchor="middle" fontSize="12">{i+1}주</text></g>)}
 {series.map(s=><g key={s.id} opacity={!focus||focus===s.id?1:.17}><polyline points={s.values.map((v,i)=>`${chartX(i)},${161-v*1.42}`).join(" ")} fill="none" stroke={s.color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>{s.values.map((v,i)=><circle key={i} cx={chartX(i)} cy={161-v*1.42} r="4.2" fill={s.color} stroke="#212038" strokeWidth="1.5"><title>{`${s.id} ${i+1}주차 ${v.toFixed(1)}%`}</title></circle>)}</g>)}
 {Array.from({length:finishedWeek},(_,i)=><rect key={i} x={Math.max(43,chartX(i)-45)} y="13" width="78" height="155" fill="transparent" onMouseEnter={()=>setPoint(i)} onMouseLeave={()=>setPoint(null)} onClick={()=>setPoint(point===i?null:i)}/>)}
 </svg>{point!==null&&<div className="chartTooltip"><b>{point+1}주차 누적</b>{series.filter(s=>!focus||focus===s.id).map(s=><span key={s.id}><i style={{background:s.color}}/>{s.id}<strong>{s.values[point].toFixed(1)}%</strong></span>)}</div>}</div></>
}
export default function Home(){
 const [hidden,toggle]=useResultVisibility();
 const [next,setNext]=useState(0),[met,setMet]=useState<keyof typeof meta>("pick");
 const game=upcomingMatches[next];
 return <><Nav page="/"/><main className="dashboard content"><DemoNotice/>
  <div className="topGrid">
  <section className="hero panel"><div className="heroCopy"><span className="heroSeason">LEAGUE OF LEGENDS CHAMPIONS KOREA</span><h1>2026 LCK <b>SPRING</b></h1><p>정규 시즌 대시보드</p><Link href="/matches" className="heroLink"><CalendarDays size={15}/> 경기 일정 확인</Link></div></section>
  <Panel title="다음 경기" className="nextPanel" action={<div className="iconGroup"><IconButton label="이전 대진" disabled={next===0} onClick={()=>setNext(n=>n-1)}><ChevronLeft size={18}/></IconButton><IconButton label="다음 대진" disabled={next===upcomingMatches.length-1} onClick={()=>setNext(n=>n+1)}><ChevronRight size={18}/></IconButton></div>}>
    <div className="nextGame"><span>{season.title} · {game.week}주차</span><strong className="nextDate">{dateLabel(game.date)} {game.time} <small>KST</small></strong><div className="heroMatch"><TeamBadge id={game.home} large/><span>VS</span><TeamBadge id={game.away} large/></div><div className="matchIndicator">{next+1} / {upcomingMatches.length}</div><Link className="nextMatchLink" href={`/matches?match=${game.id}`}>경기 상세 <ChevronRight size={14}/></Link></div>
  </Panel>
  <Panel title="리그 현황" className="leagueStatus" action={<span className="pill">데모 시즌</span>}><p className="seasonName">{season.title}</p><dl>{[["정규 시즌",currentWeek+"주 차"],["패치 버전",season.patch],["진행 경기",stats.matches+" / "+season.total],["시즌 기간",season.start+" – "+season.end]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><div className="progress"><i style={{width:`${stats.matches/season.total*100}%`}}/></div></Panel>
  </div>
  <div className="kpiGrid dashboardKpis">{kpis.map(({label,value,Icon},i)=><div className="kpi" key={label}><span className={`kpiIcon ${i===3?"red":i===2?"blue":""}`}><Icon size={23}/></span><div><small>{label}</small><strong>{value}</strong></div></div>)}</div>
  <div className="middleGrid dashboardGrid">
   <Panel title="리그 순위" className="rankingPanel" action={<LinkAction href="/league">전체 기록</LinkAction>}><div className="tableScroll"><table className="rankTable"><thead><tr><th>#</th><th>팀</th><th>승</th><th>패</th><th>득실</th><th>승률</th><th>최근</th></tr></thead><tbody>{rankings.map((r,i)=><tr key={r.team.id}><td><span className={`rankNum ${i<3?"topRank":""}`}>{i+1}</span></td><td><TeamBadge id={r.team.id}/></td><td>{r.wins}</td><td>{r.losses}</td><td className={r.diff>0?"positive":r.diff<0?"negative":""}>{r.diff>0?"+":""}{r.diff}</td><td>{r.rate.toFixed(0)}%</td><td className="streak">{r.streak.replace(" 연속","")}</td></tr>)}</tbody></table></div></Panel>
   <div className="centerGrid">
    <div className="analyticsGrid">
      <Panel title="시즌 승률 추이" className="trendPanel" action={<small className="muted">누적 승률</small>}><Trend/></Panel>
      <Panel title="메타 현황" className="metaPanel" action={<small className="muted">{season.patch}</small>}><Segments label="메타 지표" value={met} onChange={s=>setMet(s as keyof typeof meta)} options={[{label:"픽률 TOP",value:"pick"},{label:"밴율 TOP",value:"ban"},{label:"승률 TOP",value:"win"}]}/><div className="metaList">{meta[met].map(([name,rate],i)=><div className="metaRow" key={name}><span className="metaNum">{i+1}</span><span className="champAvatar" aria-hidden="true">{name[0]}</span><b>{name}</b><div className="metaBar"><i style={{width:`${rate}%`}}/></div><strong>{rate.toFixed(1)}%</strong></div>)}</div></Panel>
    </div>
   </div>
   <Panel title="최근 경기 결과" className="resultsPanel" action={<div className="resultActions"><label className="spoilerSwitch"><input type="checkbox" checked={hidden} onChange={e=>toggle(e.target.checked)}/><span>스포일러 가리기</span></label><LinkAction href="/matches">전체 보기</LinkAction></div>}>
    <div className="recentGrid">{completedMatches.slice(-5).reverse().map(m=><Link className="recentCard recentMatchLink" key={m.id} href={`/matches?match=${m.id}`} aria-label={`${dateLabel(m.date)} ${m.home} 대 ${m.away} 경기 상세`}><p>{dateLabel(m.date)}</p><small>{m.week}주차 · {m.time}</small><MatchCard match={m} compact hidden={hidden}/>{hidden&&<small>결과 숨김</small>}</Link>)}</div>
   </Panel>
  </div>
  <div className="featureGrid">{navItems.filter(n=>n.icon).map(({href,name,icon:Icon})=><Link key={href} href={href} className="featureTile"><div className="featureArt">{Icon&&<Icon strokeWidth={.8} size={100}/>}</div><div><h3>{name}<ChevronRight size={17}/></h3><span>(공사중)</span></div></Link>)}</div>
 <footer className="footer"><span>LCK MONITOR</span><span>비공식 팬 프로젝트 · 경기 데이터 연동 전 UI 데모</span></footer>
 </main></>
}
