import {test} from "node:test";
import assert from "node:assert/strict";
import {teams,matches,completedMatches,standings,stats,finishedWeek,matchWinner} from "../lib/league-data.ts";
test("each week has ten distinct participating teams and each pair plays once",()=>{
  assert.equal(matches.length,45);
  assert.equal(new Set(matches.map(m=>[m.home,m.away].sort().join("-"))).size,45);
  for(let i=1;i<=9;i++){
    const week=matches.filter(m=>m.week===i);
    assert.equal(week.length,5);
    assert.equal(new Set(week.flatMap(m=>[m.home,m.away])).size,teams.length);
  }
});
test("completed scores exactly match set winners; scheduled matches have no results",()=>{
  for(const m of matches){
    if(m.status==="scheduled"){assert.equal(m.scores,null);assert.equal(m.sets.length,0);continue}
    assert.equal(m.scores[0],m.sets.filter(s=>s.winner===m.home).length);
    assert.equal(m.scores[1],m.sets.filter(s=>s.winner===m.away).length);
    assert.equal(m.sets.at(-1).winner,matchWinner(m));
    assert.equal(Math.max(...m.scores),2);
  }
});
test("league totals balance in each week",()=>{
  for(let w=1;w<=finishedWeek;w++){
    const rows=standings(w),played=completedMatches.filter(m=>m.week<=w);
    assert.equal(rows.reduce((n,r)=>n+r.wins,0),played.length);
    assert.equal(rows.reduce((n,r)=>n+r.losses,0),played.length);
    assert.equal(rows.reduce((n,r)=>n+r.sw,0),rows.reduce((n,r)=>n+r.sl,0));
    for(const r of rows)assert.equal(r.rate,r.wins/(r.wins+r.losses)*100);
  }
  assert.equal(Number(stats.blue)+Number(stats.red),100);
});

import {teamBreakdowns,weeklyRecords,rankHistory} from "../lib/league-data.ts";
test("side breakdown counts every set for exactly one blue and one red team",()=>{
  for(let w=1;w<=finishedWeek;w++){
    const rows=teamBreakdowns(w),sets=completedMatches.filter(m=>m.week<=w).flatMap(m=>m.sets);
    for(const side of ["blue","red"]){
      assert.equal(rows.reduce((n,r)=>n+r[side].played,0),sets.length);
      assert.equal(rows.reduce((n,r)=>n+r[side].wins,0),sets.filter(s=>s.side===side).length);
    }
  }
});
test("weekly totals and rank history agree with cumulative standings",()=>{
  for(const r of standings()){
    const weeks=weeklyRecords(r.team.id);
    assert.equal(weeks.reduce((n,w)=>n+w.wins,0),r.wins);
    assert.equal(weeks.reduce((n,w)=>n+w.losses,0),r.losses);
    assert.equal(weeks.reduce((n,w)=>n+w.setDiff,0),r.diff);
    assert.equal(rankHistory(r.team.id).at(-1),standings().findIndex(x=>x.team.id===r.team.id)+1);
  }
});

import {filterScheduleMatches,monthBounds,shiftMonth,parseScheduleQuery,matchSummary} from "../lib/league-data.ts";
test("schedule month, day, team, week and status filters compose",()=>{
  const month=matches[0].date.slice(0,7);
  const filtered=filterScheduleMatches({month,team:"GEN",status:"completed"});
  assert.ok(filtered.length);
  assert.ok(filtered.every(m=>m.date.startsWith(month+"-")&&[m.home,m.away].includes("GEN")&&m.status==="completed"));
  const match=filtered[0];
  assert.equal(filterScheduleMatches({month,team:"GEN",status:"completed",day:match.date,week:String(match.week)}).length,1);
  assert.equal(filterScheduleMatches({month:"1990-01"}).length,0);
  assert.equal(filterScheduleMatches({status:"scheduled"}).length+completedMatches.length,matches.length);
});
test("calendar bounds derive from fixtures and month navigation handles year rollover",()=>{
  assert.deepEqual(monthBounds(),{first:matches[0].date.slice(0,7),last:matches.at(-1).date.slice(0,7)});
  assert.equal(shiftMonth("2026-12",1),"2027-01");
  assert.equal(shiftMonth("2026-01",-1),"2025-12");
});
test("match query links select an exact match and invalid values are ignored",()=>{
  const match=matches[10];
  assert.equal(parseScheduleQuery("?match="+match.id).match,match);
  assert.equal(parseScheduleQuery("?match="+match.id+"&team=T1").team,"all");
  assert.equal(parseScheduleQuery("?team=GEN").team,"GEN");
  assert.deepEqual(parseScheduleQuery("?team=invalid&match=invalid"),{match:undefined,team:"all"});
});
test("match detail aggregates set durations and side wins without inventing scheduled results",()=>{
  for(const m of matches){
    const summary=matchSummary(m);
    if(m.status==="scheduled"){assert.equal(summary,null);continue}
    assert.equal(summary.total,m.sets.reduce((sum,set)=>sum+set.duration,0));
    assert.equal(summary.average,Math.round(summary.total/m.sets.length));
    assert.equal(summary.sets,m.sets.length);
    assert.equal(summary.winner,matchWinner(m));
    for(let i=0;i<2;i++){
      const row=summary.teamResults[i];
      assert.equal(row.wins,m.scores[i]);
      assert.equal(row.blueWins+row.redWins,row.wins);
    }
  }
});
