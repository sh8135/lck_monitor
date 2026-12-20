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
