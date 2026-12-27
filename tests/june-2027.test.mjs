import test from "node:test";
import assert from "node:assert/strict";
import { validateDataset, mergeDataset, rankTopics, backtest } from "../app/june-2027/evidence.ts";
import { makeSession, totalScore, deduplicate } from "../app/june-2027/practice.ts";

function row(examDate, shift, questionId, topic) {
  return {paper: 2, examDate, shift, questionId, unit: "Political Theory", topic, paperSourceId: "paper-"+examDate+"-"+shift, keySourceId:"key-"+examDate+"-"+shift, verification:"final-key-paired"};
}
const obs = [row("2023-01-01","1","a","Justice"), row("2023-01-01","1","b","Liberty"), row("2024-01-01","1","c","Justice"), row("2024-01-01","2","d","Liberty"), row("2025-01-01","1","e","Justice"), row("2025-01-01","2","f","Unseen topic")];
function makeData(observations) {
  const sources = [];
  const sessions = new Set();
  for (const o of observations) {
    const s = o.examDate+"-"+o.shift;
    if(sessions.has(s)) continue;
    sessions.add(s);
    sources.push({id:o.paperSourceId,title:"Paper "+s,url:"https://ugcnet.nta.ac.in/paper.pdf",kind:"question-paper",authority:"official",examDate:o.examDate,shift:o.shift});
    sources.push({id:o.keySourceId,title:"Key "+s,url:"https://ugcnet.nta.ac.in/key.pdf",kind:"final-key",authority:"official",examDate:o.examDate,shift:o.shift});
  }
  return {version:1,sources,observations};
}
test("valid paired records, duplicate entries and conflicts", () => {
  const data = validateDataset(makeData(obs));
  assert.equal(data.observations.length, 6);
  assert.equal(mergeDataset(data, data).observations.length, 6);
  assert.throws(() => validateDataset({...data,observations:[...obs,obs[0]]}), /Duplicate/);
  assert.throws(() => mergeDataset(data, {...data,observations:[{...obs[0],topic:"Different"}]}), /Conflicting/);
  assert.throws(() => validateDataset({...data,observations:[{...obs[0],keySourceId:"missing"}]}), /must match/);
  assert.throws(() => validateDataset({...data,sources:data.sources.map((s,i)=>i===0?{...s,url:"javascript:alert(1)"}:s)}), /Invalid source/);
  assert.throws(() => validateDataset({...data,sources:data.sources.map((s,i)=>i===0?{...s,url:"https://nta.ac.in.evil.example/fake"}:s)}), /Invalid source/);
  assert.throws(() => validateDataset({...data,observations:[{...obs[0],examDate:"2023-02-30"}]}), /Invalid observation/);
});
test("no same-day or future evidence in chronological holdout", () => {
  const folds = backtest(obs,2,2);
  assert.equal(folds.length,1);
  assert.equal(folds[0].date, "2025-01-01");
  assert.equal(folds[0].trainingDates,2);
  assert.equal(folds[0].tested,2);
  assert.equal(folds[0].shiftHits,1);
  assert.equal(folds[0].frequencyHits,1);
  assert.equal(rankTopics(obs,2)[0].topic,"Justice");
  assert.deepEqual(backtest(obs.slice(0,4),2,20),[]);
  assert.deepEqual(backtest(obs,1,20),[]);
});
const bank = Array.from({length:40},(_,i)=>({id:"q"+i,paper:i<20?1:2,unit:"Sample",format:"Direct",question:"Sample "+i,options:["a","b","c","d"],answer:0,explain:"Sample",archiveGroup:"Core practice"}));
test("practice quota, repeat seed and mistake priority", () => {
  const session = makeSession(bank,10,12,{"q21":{wrong:1,correct:0}},"mixed");
  assert.equal(session.ids.length,10);
  assert.equal(session.ids.filter(id => Number(id.slice(1))>=20).length,7);
  assert.equal(session.ids[0],"q21");
  assert.deepEqual(session,makeSession(bank,10,12,{"q21":{wrong:1,correct:0}},"mixed"));
  assert.equal(makeSession(bank,10,9,{},"1").ids.filter(id=>Number(id.slice(1))<20).length,10);
  assert.deepEqual(makeSession(bank,10,12,{"q21":{wrong:1,correct:0}},"mixed",true).ids,["q21"]);
  assert.equal(deduplicate([...bank,{...bank[0],id:"duplicate"}]).length,40);
});
test("score derives from actual answer key, never stored correct flag", () => {
  const session = makeSession(bank,10,12,{},"mixed");
  const result = totalScore({...session,answers:{[session.ids[0]]:{picked:0,correct:false},[session.ids[1]]:{picked:3,correct:true}}},bank);
  assert.deepEqual(result,{answered:2,correct:1,marks:2,total:20});
});

import { validateFeed, readFeed } from "../app/june-2027/research-feed.ts";
test("public feed rejects non-public schema fields, invalid timestamps and missing references", () => {
  const base = validateDataset({version:1,sources:[],observations:[]});
  const empty = {version:1,publishedAt:null,dataset:base,highlights:[]};
  assert.deepEqual(readFeed(JSON.stringify(empty),base),empty);
  const dataset = makeData(obs);
  const feed = {version:1,publishedAt:"2026-12-28T04:30:00.000Z",dataset,highlights:[{title:"Fixture only",summary:"A source-linked fixture.",sourceIds:[dataset.sources[0].id]}]};
  assert.equal(validateFeed(feed,base).dataset.observations.length,6);
  assert.throws(()=>validateFeed({...feed,privateScores:[]},base),/Invalid research feed/);
  assert.throws(()=>validateFeed({...feed,publishedAt:null},base),/Unpublished/);
  assert.throws(()=>validateFeed({...feed,publishedAt:"2026-02-30T00:00:00.000Z"},base),/timestamp/);
  assert.throws(()=>validateFeed({...feed,highlights:[{...feed.highlights[0],sourceIds:["missing"]}]},base),/references/);
  assert.throws(()=>validateFeed({...feed,dataset:{...dataset,observations:[{...obs[0],selectedResponse:2}]}},base),/Unexpected observation/);
  assert.throws(()=>validateFeed({...feed,dataset:{...dataset,sources:dataset.sources.map((s,i)=>i===0?{...s,privateId:"x"}:s)}},base),/Unexpected source/);
  assert.throws(()=>validateFeed(feed,validateDataset({...dataset,sources:dataset.sources.map((s,i)=>i===0?{...s,title:"Conflict"}:s)})),/Conflicting source/);
});
