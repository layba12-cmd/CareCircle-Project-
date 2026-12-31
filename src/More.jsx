import {useState} from "react";
import {LineChart,Line,ResponsiveContainer,Tooltip,XAxis,YAxis} from "recharts";
import {useStore,day,uid} from "./store";
const Title=({t,s})=><div><h1 className="text-3xl font-bold">{t}</h1><p className="opacity-70">{s}</p></div>;
const Input=({label,...p})=><label className="block">{label}<input className="input" required {...p}/></label>;
const submit=fn=>e=>{e.preventDefault();fn(Object.fromEntries(new FormData(e.target)));e.target.reset()};
export function Medications(){
 const {family,change,user}=useStore(),meds=family.meds||[],today=day();
 const done=meds.filter(m=>m.taken?.[today]).length;
 return <><Title t="Medicine tracker" s="Record each dose so nobody gives it twice. Follow the doctor’s prescription."/>
 <form className="card grid gap-3 md:grid-cols-4" onSubmit={submit(v=>change(f=>({meds:[...(f.meds||[]),{...v,id:uid(),taken:{}}]}),`added medicine “${v.name}”`))}><Input label="Medicine" name="name"/><Input label="Dose as prescribed" name="dose"/><Input label="Time" name="time" type="time"/><button className="btn self-end">Add medicine</button></form>
 <div className="card"><p>{done} of {meds.length} recorded today</p><div className="mt-2 h-3 rounded-full bg-slate-200"><div className="h-3 rounded-full bg-emerald-500 transition-all" style={{width:`${meds.length?done/meds.length*100:0}%`}}/></div></div>
 {[...meds].sort((a,b)=>a.time.localeCompare(b.time)).map(m=><div key={m.id} className="card flex flex-wrap items-center justify-between gap-3"><div><b>{m.name}</b><p>{m.dose}, {m.time}</p>{m.taken[today]&&<p className="text-emerald-600">Given, recorded by {m.taken[today]}</p>}</div>
 <div className="flex gap-3"><button className="btn disabled:opacity-40" disabled={!!m.taken[today]} onClick={()=>change(f=>({meds:f.meds.map(x=>x.id===m.id?{...x,taken:{...x.taken,[today]:user.name}}:x)}),`recorded “${m.name}” as given`)}>Mark given</button><button onClick={()=>confirm(`Remove ${m.name}?`)&&change(f=>({meds:f.meds.filter(x=>x.id!==m.id)}),`removed medicine “${m.name}”`)}>Remove</button></div></div>)}</>;
}
const moods=["Very low","Low","Okay","Good","Very good"];
export function Wellbeing(){
 const {family,change,user}=useStore(),list=family.checkins||[];
 return <><Title t="Wellbeing check-ins" s="A simple daily note of mood and sleep. This is not a medical assessment."/>
 <form className="card grid gap-3 md:grid-cols-4" onSubmit={submit(v=>change(f=>({checkins:[...(f.checkins||[]).filter(c=>c.date!==v.date),{...v,mood:+v.mood,sleep:+v.sleep,by:user.name}].sort((a,b)=>a.date.localeCompare(b.date))}),"saved a wellbeing check-in"))}>
 <Input label="Date" name="date" type="date" defaultValue={day()} max={day()}/><label>Mood<select className="input" name="mood" defaultValue="3">{moods.map((m,i)=><option key={m} value={i+1}>{m}</option>)}</select></label><Input label="Hours of sleep" name="sleep" type="number" min="0" max="24" step="0.5"/><button className="btn self-end">Save check-in</button></form>
 {list.length?<div className="card h-72"><p>Mood (1–5, green) and sleep hours (purple), last 14 entries</p><ResponsiveContainer height="90%"><LineChart data={list.slice(-14)}><XAxis dataKey="date"/><YAxis/><Tooltip/><Line dataKey="mood" stroke="#10b981" strokeWidth={3}/><Line dataKey="sleep" stroke="#8b5cf6" strokeWidth={3}/></LineChart></ResponsiveContainer></div>:<p className="card">No check-ins yet. Save today’s to start the chart.</p>}</>;
}
export function Emergency(){
 const {family,change}=useStore(),[saved,setSaved]=useState(false),e=family.emergency||{};
 const fields=[["contact","Main family contact"],["phone","Contact phone"],["doctor","Doctor and phone"],["blood","Blood group"],["allergies","Allergies"],["conditions","Health conditions"]];
 return <><Title t="Emergency card" s="Key details in one place. In an emergency, call your local emergency number first."/>
 <form className="card grid gap-3 md:grid-cols-2" onChange={()=>setSaved(false)} onSubmit={ev=>{ev.preventDefault();const v=Object.fromEntries(new FormData(ev.target));change(()=>({emergency:v}),"updated the emergency card");setSaved(true)}}>
 <h2 className="text-2xl font-bold text-rose-600 md:col-span-2">{family.elder}</h2>{fields.map(([k,l])=><Input key={k} label={l} name={k} defaultValue={e[k]} required={false}/>)}
 <div className="flex gap-3 print:hidden"><button className="btn">Save</button><button type="button" onClick={()=>window.print()}>Print card</button></div>{saved&&<p role="status" className="text-emerald-600">Saved</p>}</form></>;
}
