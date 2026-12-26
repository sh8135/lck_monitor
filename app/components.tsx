"use client";
import {useState,useEffect,useRef} from "react";
import Link from "next/link";
import {Search,ChevronDown,ChevronLeft,ChevronRight,Construction,ChartNoAxesCombined,Users,UserRound,Swords,Layers,Database,Archive,Menu,X} from "lucide-react";
import {teams,teamById,Match,dateLabel,durationLabel,season} from "../lib/league-data";

export const navItems=[
  {href:"/",name:"대시보드"},{href:"/matches",name:"경기 일정"},{href:"/league",name:"리그 기록"},
  {href:"/teams",name:"팀 분석",icon:Users},{href:"/players",name:"선수 분석",icon:UserRound},{href:"/analysis",name:"경기 분석",icon:Swords},{href:"/draft",name:"밴픽 분석",icon:Layers},{href:"/analytics",name:"데이터랩",icon:Database},{href:"/archive",name:"아카이브",icon:Archive},
];
export const isReady=(href:string)=>["/","/matches","/league"].includes(href);
export function Brand(){return <Link href="/" className="brand" aria-label="LCK Monitor 홈"><span className="brandSymbol" aria-hidden="true">LM</span><span><strong>LCK <b>MONITOR</b></strong><small>비공식 팬 통계 사이트</small></span></Link>}
export function Nav({page}:{page:string}){
  const [query,setQuery]=useState(""),[open,setOpen]=useState(false),[menu,setMenu]=useState(false);
  const searchRef=useRef<HTMLDivElement>(null);
  const menuButton=useRef<HTMLButtonElement>(null);
  useEffect(()=>{const fn=(e:MouseEvent)=>{if(!searchRef.current?.contains(e.target as Node))setOpen(false)};document.addEventListener("mousedown",fn);return()=>document.removeEventListener("mousedown",fn)},[]);
  useEffect(()=>{const fn=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);setMenu(false);if(menu)menuButton.current?.focus()}};document.addEventListener("keydown",fn);return()=>document.removeEventListener("keydown",fn)},[menu]);
  const results=teams.filter(t=>`${t.id} ${t.name}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <header className="topbar"><div className="topbarInner">
    <button ref={menuButton} className="mobileMenuBtn iconBtn" aria-label={menu?"메뉴 닫기":"전체 메뉴 열기"} aria-expanded={menu} aria-controls="mobile-menu" onClick={()=>setMenu(!menu)}>{menu?<X size={21}/>:<Menu size={21}/>}</button>
    <Brand/><nav aria-label="주 메뉴">{navItems.map(item=><Link key={item.href} href={item.href} aria-current={page===item.href?"page":undefined} className={`${page===item.href?"active":""} ${isReady(item.href)?"":"navSecondary"}`}>{item.name}{!isReady(item.href)&&<span className="navConstruction"> (공사중)</span>}</Link>)}</nav>
    <div className="searchBox" ref={searchRef}><Search size={17}/><input aria-label="팀 검색" placeholder="팀 검색..." value={query} onFocus={()=>{setOpen(true);setMenu(false)}} onChange={e=>{setQuery(e.target.value);setOpen(true)}} onKeyDown={e=>{if(e.key==="Escape")setOpen(false)}}/>
      {open&&<div className="searchResults"><p>팀의 경기 일정</p>{results.length?results.map(t=><Link key={t.id} href={`/matches?team=${t.id}`} onClick={()=>{setQuery("");setOpen(false);window.dispatchEvent(new CustomEvent("lck-team-filter",{detail:t.id}))}}><TeamBadge id={t.id}/><span>{t.name}</span></Link>):<div className="noSearch">검색 결과가 없습니다.</div>}</div>}
    </div>
  </div>
  {menu&&<div className="mobileMenu" id="mobile-menu"><nav aria-label="전체 메뉴">{navItems.map(item=><Link key={item.href} href={item.href} onClick={()=>setMenu(false)} aria-current={page===item.href?"page":undefined} className={page===item.href?"active":""}>{item.name}{!isReady(item.href)&&<span className="pill">(공사중)</span>}</Link>)}</nav></div>}
  </header>
}
export function DemoNotice(){return <div className="demoLine"><span><i/> 비공식 팬 사이트 · 예시 데이터</span><span>실제 경기 일정 및 결과와 다를 수 있습니다.</span></div>}
export function Panel({title,action,children,className=""}:{title:string;action?:React.ReactNode;children:React.ReactNode;className?:string}){return <section className={`panel ${className}`}><div className="panelHeader"><h2>{title}</h2>{action}</div>{children}</section>}
/** Original typographic identifier, not an official team logo or imitation. */
export function TeamBadge({id,large=false}:{id:string;large?:boolean}){
  const team=teamById(id);
  return <span className={`teamBadge ${large?"large":""}`} title={team.name}><span className="teamMark" style={{"--team":team.color} as React.CSSProperties}>{id}</span></span>
}
export function Select({label,value,options,onChange}:{label:string;value:string;options:{label:string;value:string}[];onChange:(v:string)=>void}){return <label className="selectBox"><span className="sr-only">{label}</span><select aria-label={label} value={value} onChange={e=>onChange(e.target.value)}>{options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select><ChevronDown size={15}/></label>}
export function Segments({options,value,onChange,label}:{options:{label:string;value:string}[];value:string;onChange:(s:string)=>void;label:string}){return <div className="segments" role="group" aria-label={label}>{options.map(o=><button key={o.value} aria-pressed={o.value===value} onClick={()=>onChange(o.value)}>{o.label}</button>)}</div>}
export function LinkAction({href,children}:{href:string;children:React.ReactNode}){return <Link href={href} className="linkAction">{children}<ChevronRight size={14}/></Link>}
export function IconButton({label,onClick,disabled=false,children}:{label:string;onClick:()=>void;disabled?:boolean;children:React.ReactNode}){return <button className="iconBtn" aria-label={label} onClick={onClick} disabled={disabled}>{children}</button>}
export function MatchCard({match,compact=false,hidden=false}:{match:Match;compact?:boolean;hidden?:boolean}){
  if(compact)return <div className="compactMatch"><TeamBadge id={match.home}/><strong className="smallScore">{hidden?"VS":match.scores?.join(" : ")??"VS"}</strong><TeamBadge id={match.away}/></div>;
  return <details className="matchCard"><summary><span className="matchTime">{match.time}<small>BO3</small></span><span className="matchTeam home"><TeamBadge id={match.home}/></span><strong className="matchScore">{hidden?"VS":match.scores?.join(" : ")??"VS"}</strong><span className="matchTeam away"><TeamBadge id={match.away}/></span><span className={`status ${match.status}`}>{match.status==="completed"?"종료":"예정"}</span><ChevronDown className="detailChevron" size={17}/></summary><div className="matchDetail">{hidden&&match.status==="completed"?<p>경기 결과 숨기기가 켜져 있습니다.</p>:match.status==="completed"?match.sets.map((s,i)=><div key={i} className="setDetail"><small>{i+1}세트</small><TeamBadge id={s.winner}/><span>{durationLabel(s.duration)}</span><span className={s.side==="blue"?"blueText":"redText"}>{s.side==="blue"?"블루":"레드"}</span></div>):<p>{dateLabel(match.date)} {match.time} KST · 3전 2선승제. 세트 기록은 경기 종료 후 표시됩니다.</p>}</div></details>
}
export function PageTitle({title,subtitle,icon}:{title:string;subtitle:string;icon?:React.ReactNode}){return <div className="pageTitle"><div><p>{season.title} <span> / </span> {season.label}</p><h1>{title}</h1><div className="subTitle">{subtitle}</div></div>{icon&&<div className="pageTitleIcon">{icon}</div>}</div>}
export function ComingSoon({page}:{page:string}){const item=navItems.find(n=>n.href===page);return <><Nav page={page}/><main className="content"><DemoNotice/><PageTitle title={item?.name??"관리자"} subtitle="현재 개발 중인 기능입니다."/><div className="emptyPanel"><Construction size={45}/><h2>(공사중)</h2><Link className="primaryBtn" href="/">대시보드로 이동</Link></div></main></>}
