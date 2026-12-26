/** UI fixtures, deliberately not official results. Keep the data boundary here. */
export type Team = { id: string; name: string; color: string };
export const teams: Team[] = [
  {id:"GEN",name:"Gen.G",color:"#dbb85b"},
  {id:"T1",name:"T1",color:"#ff435c"},
  {id:"HLE",name:"Hanwha Life Esports",color:"#ff944c"},
  {id:"DK",name:"Dplus KIA",color:"#a9b8e9"},
  {id:"KT",name:"KT Rolster",color:"#f04a5b"},
  {id:"DNF",name:"DN Freecs",color:"#5785ff"},
  {id:"BRO",name:"OKSavingsBank BRION",color:"#54bd97"},
  {id:"NS",name:"Nongshim RedForce",color:"#f76273"},
  {id:"DRX",name:"DRX",color:"#8a9dff"},
  {id:"FOX",name:"BNK FEARX",color:"#f5c43d"},
];
export type Match = {id:string; home:string; away:string; week:number; date:string; time:string; status:"completed"|"scheduled"; scores:[number,number]|null; sets:{winner:string;duration:number;side:"blue"|"red"}[]};
export const teamById = (id:string) => teams.find(t=>t.id===id)!;
export const currentWeek = 6;
export const finishedWeek = 5;
export const season = { title:"2026 LCK SPRING", patch:"26.03", label:"정규 시즌", start:"2026.03.02",end:"2026.05.03", total:45 };
function createFixtures(): Match[] {
  const rotation=teams.map(t=>t.id);
  const result: Match[]=[];
  for(let week=1;week<=9;week++) {
    for(let j=0;j<5;j++) {
      const home=rotation[j],away=rotation[9-j];
      const date=new Date(Date.UTC(2026,2,2+(week-1)*7+Math.floor(j/2)*2));
      const time=j%2===0?"17:00":"19:30";
      const completed=week<currentWeek;
      const homeRank=teams.findIndex(t=>t.id===home),awayRank=teams.findIndex(t=>t.id===away);
      const roll=((week*59+j*37+homeRank*17+awayRank*11)%101)/100;
      const homeWins=roll<Math.min(.88,Math.max(.12,.5+(awayRank-homeRank)*.065));
      const close=(week+j)%3!==0;
      const scores:[number,number]=homeWins?[2,close?1:0]:[close?1:0,2];
      const winner=homeWins?home:away,loser=homeWins?away:home;
      const sequence=close?[winner,loser,winner]:[winner,winner];
      result.push({id:`demo-${week}-${j}`,home,away,week,date:date.toISOString().slice(0,10),time,status:completed?"completed":"scheduled",scores:completed?scores:null,sets:completed?sequence.map((win,k)=>({winner:win,duration:27*60+((week*137+j*83+k*197)%640),side:((week+j+k)%7<4?"blue":"red")})):[]});
    }
    rotation.splice(1,0,rotation.pop()!);
  }
  return result;
}
export const matches=createFixtures();
export const completedMatches=matches.filter(m=>m.status==="completed");
export const upcomingMatches=matches.filter(m=>m.status==="scheduled");
export function matchWinner(m:Match){return m.scores?(m.scores[0]>m.scores[1]?m.home:m.away):null}
export function standings(week=finishedWeek){
  return teams.map(team=>{
    const played=completedMatches.filter(m=>m.week<=week&&(m.home===team.id||m.away===team.id));
    const wins=played.filter(m=>matchWinner(m)===team.id).length;
    const sw=played.reduce((sum,m)=>sum+m.scores![m.home===team.id?0:1],0);
    const sl=played.reduce((sum,m)=>sum+m.scores![m.home===team.id?1:0],0);
    const form=played.map(m=>matchWinner(m)===team.id?"승" as const:"패" as const);
    const last=form.at(-1);
    let streak=0; for(let i=form.length-1;i>=0&&form[i]===last;i--)streak++;
    return {team,played:played.length,wins,losses:played.length-wins,sw,sl,diff:sw-sl,rate:played.length?wins/played.length*100:0,form,streak:last?`${streak}${last} 연속`:"—"};
  }).sort((a,b)=>b.wins-a.wins||b.diff-a.diff||b.sw-a.sw||a.team.id.localeCompare(b.team.id));
}
export const stats=(()=>{
  const sets=completedMatches.flatMap(m=>m.sets);
  const avg=Math.round(sets.reduce((s,v)=>s+v.duration,0)/sets.length);
  const blue=sets.filter(s=>s.side==="blue").length/sets.length*100;
  return {matches:completedMatches.length,sets:sets.length,avg:`${Math.floor(avg/60)}:${String(avg%60).padStart(2,"0")}`,blue:blue.toFixed(1),red:(100-blue).toFixed(1)};
})();
export const meta = {
  pick:[["요네",42.6],["아지르",38.9],["바루스",36.1],["스카너",34.8],["럼블",33.2]],
  ban:[["럼블",71.2],["요네",65.3],["아리",54.4],["바이",48.1],["애쉬",43.4]],
  win:[["아리",66.7],["바루스",63.4],["바이",60.1],["요네",57.8],["아지르",55.2]],
} as const;
export const dateLabel=(date:string,weekday=true)=>{const d=new Date(date+"T00:00:00Z");return `${date.slice(5).replace("-",".")}${weekday?` (${"일월화수목금토"[d.getUTCDay()]})`:""}`};
export const durationLabel=(n:number)=>`${Math.floor(n/60)}:${String(n%60).padStart(2,"0")}`;

/** Side denotes the winning side of a set. The other participant played the opposite side. */
export function teamBreakdowns(week=finishedWeek) {
  return standings(week).map(row=>{
    const games=completedMatches.filter(m=>m.week<=week&&[m.home,m.away].includes(row.team.id));
    const sides={blue:{played:0,wins:0},red:{played:0,wins:0}};
    let run=0,longestWin=0,longestLoss=0;
    for(const m of games) {
      run=matchWinner(m)===row.team.id?Math.max(run,0)+1:Math.min(run,0)-1;
      longestWin=Math.max(longestWin,run);longestLoss=Math.max(longestLoss,-run);
      for(const set of m.sets){
        const won=set.winner===row.team.id;
        const side=won?set.side:set.side==="blue"?"red":"blue";
        sides[side].played++;if(won)sides[side].wins++;
      }
    }
    return {team:row.team,streak:row.streak,longestWin,longestLoss,...sides};
  });
}
export function weeklyRecords(teamId:string,week=finishedWeek){
  return Array.from({length:week},(_,i)=>{
    const games=completedMatches.filter(m=>m.week===i+1&&[m.home,m.away].includes(teamId));
    const wins=games.filter(m=>matchWinner(m)===teamId).length;
    const setDiff=games.reduce((n,m)=>n+(m.home===teamId?m.scores![0]-m.scores![1]:m.scores![1]-m.scores![0]),0);
    return {week:i+1,wins,losses:games.length-wins,setDiff};
  });
}
export function rankHistory(teamId:string,week=finishedWeek){
  return Array.from({length:week},(_,i)=>standings(i+1).findIndex(r=>r.team.id===teamId)+1);
}

export type ScheduleFilters = {team?:string;status?:string;week?:string;month?:string;day?:string};
/** Month and day are YYYY-MM and YYYY-MM-DD, respectively. Filters compose. */
export function filterScheduleMatches(filters:ScheduleFilters={},source:readonly Match[]=matches) {
  return source.filter(m=>
    (!filters.team||filters.team==="all"||m.home===filters.team||m.away===filters.team)&&
    (!filters.status||filters.status==="all"||m.status===filters.status)&&
    (!filters.week||filters.week==="all"||m.week===Number(filters.week))&&
    (!filters.month||m.date.startsWith(filters.month+"-"))&&
    (!filters.day||m.date===filters.day)
  ).sort((a,b)=>(a.date+" "+a.time).localeCompare(b.date+" "+b.time)||a.id.localeCompare(b.id));
}
export function monthBounds(source:readonly Match[]=matches){
  const months=[...new Set(source.map(m=>m.date.slice(0,7)))].sort();
  return {first:months[0]??"",last:months.at(-1)??""};
}
export function shiftMonth(month:string,offset:number){
  const [year,index]=month.split("-").map(Number);
  return new Date(Date.UTC(year,index-1+offset,1)).toISOString().slice(0,7);
}
export function parseScheduleQuery(search:string){
  const query=new URLSearchParams(search);
  const match=matches.find(m=>m.id===query.get("match"));
  const team=teams.find(t=>t.id===query.get("team"));
  return {match,team:match?"all":team?.id??"all"};
}
export function matchSummary(m:Match){
  if(m.status!=="completed"||!m.scores||!m.sets.length)return null;
  const total=m.sets.reduce((n,s)=>n+s.duration,0);
  const teamResults=[m.home,m.away].map(id=>({
    id,wins:m.sets.filter(s=>s.winner===id).length,
    blueWins:m.sets.filter(s=>s.side==="blue"&&s.winner===id).length,
    redWins:m.sets.filter(s=>s.side==="red"&&s.winner===id).length,
  }));
  return {total,average:Math.round(total/m.sets.length),sets:m.sets.length,winner:matchWinner(m),teamResults};
}
