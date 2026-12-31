import {useState} from "react";
import {Bar,BarChart,ResponsiveContainer,Tooltip,XAxis,YAxis} from "recharts";
import {useStore,day,uid} from "./store";
const config={
 tasks:["Task assignments",[["title","Task"],["assignee","Assigned to","member"],["date","Due date","date"]]],
 schedules:["Care schedules",[["title","Care activity"],["date","Date","date"],["time","Time","time"],["caregiver","Caregiver","caregiver"]]],
 appointments:["Appointments",[["title","Appointment"],["date","Date","date"],["time","Time","time"],["place","Place"]]],
 logs:["Daily activity log",[["title","What happened"],["date","Date","date"]]],
 caregivers:["Caregiver profiles",[["title","Name"],["phone","Phone","tel"],["skill","Role or skills"],["availability","Availability"]]]};
const Banner=({title,img,text})=><div className="flex items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-teal-900 to-teal-600 p-6 text-white shadow-lg"><div><h1 className="text-3xl font-bold">{title}</h1>{text&&<p className="mt-1 text-teal-100">{text}</p>}</div><img src={`img/${img}.svg`} alt="" className="hidden h-32 rounded-2xl sm:block"/></div>;
export function Records({type}){
 const {family,change,members,user}=useStore(),[title,fields]=config[type],[form,setForm]=useState({}),[q,setQ]=useState("");
 const options={member:members.map(m=>m.name),caregiver:family.caregivers.map(c=>c.title)};
 const save=e=>{e.preventDefault();const item={...form,id:form.id||uid(),by:form.by||user.name};
 change(f=>({[type]:form.id?f[type].map(x=>x.id===item.id?item:x):[item,...f[type]]}),`${form.id?"updated":"added"} “${item.title}”`);setForm({})};
 const toggle=t=>change(f=>({tasks:f.tasks.map(x=>x.id===t.id?{...x,doneBy:t.doneBy?"":user.name,doneOn:day()}:x)}),`${t.doneBy?"reopened":"completed"} “${t.title}”`);
 return <><Banner title={title} img={type==="appointments"?"medical":type==="caregivers"?"family":"daily"}/>
 <form onSubmit={save} className="card grid gap-3 md:grid-cols-2">{fields.map(([k,label,kind="text"])=>{const p={className:"input",required:true,value:form[k]||"",onChange:e=>setForm({...form,[k]:e.target.value})};return <label key={k}>{label}{options[kind]?<select {...p}><option value="">Choose</option>{options[kind].map(o=><option key={o}>{o}</option>)}</select>:<input type={kind} {...p}/>}</label>})}
 <div className="flex gap-3 self-end"><button className="btn">{form.id?"Save changes":"Add"}</button>{form.id&&<button type="button" onClick={()=>setForm({})}>Cancel</button>}</div></form>
 <input className="input" placeholder="Search" value={q} onChange={e=>setQ(e.target.value)}/>
 {!family[type].length&&<p>Nothing here yet. Add the first entry with the form.</p>}
 {family[type].filter(x=>x.title.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>(a.date||"").localeCompare(b.date||"")).map(x=><div key={x.id} className="card flex flex-wrap items-center justify-between gap-3"><div><b className={x.doneBy?"line-through":""}>{x.title}</b><p className="text-slate-500">{fields.slice(1).map(([k])=>x[k]).join(", ")}</p>{x.doneBy&&<p className="text-green-700">Done by {x.doneBy} on {x.doneOn}</p>}</div>
 <div className="flex gap-4 text-teal-800">{type==="tasks"&&<button onClick={()=>toggle(x)}>{x.doneBy?"Reopen":"Mark done"}</button>}<button onClick={()=>setForm(x)}>Edit</button>{(user.role==="Coordinator"||x.by===user.name)&&<button onClick={()=>confirm(`Delete “${x.title}”?`)&&change(f=>({[type]:f[type].filter(y=>y.id!==x.id)}),`deleted “${x.title}”`)}>Delete</button>}</div></div>)}</>;
}
const List=({title,items})=><div className="card"><h2 className="mb-2 text-xl font-bold">{title}</h2>{items.length?items.map((t,i)=><p key={i} className="border-t py-2">{t}</p>):<p className="text-slate-500">Nothing to show.</p>}</div>;
export function Dashboard(){
 const {family}=useStore(),open=family.tasks.filter(t=>!t.doneBy);
 const soon=family.appointments.filter(a=>a.date>=day()&&a.date<=day(2));
 return <><Banner title={`Caring for ${family.elder}`} img="family" text="Here is what your family has planned and done."/>
 <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[["Open tasks",open.length,"bg-amber-100"],["Completed",family.tasks.length-open.length,"bg-green-100"],["Upcoming appointments",family.appointments.filter(a=>a.date>=day()).length,"bg-sky-100"],["Caregivers",family.caregivers.length,"bg-violet-100"]].map(([t,n,c])=><div key={t} className={`rounded-2xl p-5 ${c}`}><b className="text-4xl">{n}</b><p>{t}</p></div>)}</div>
 {soon.map(a=><p key={a.id} className="rounded-lg bg-amber-100 p-3">Reminder: {a.title} on {a.date} at {a.time}</p>)}
 <div className="grid gap-4 md:grid-cols-2"><List title="Open tasks" items={open.map(t=>`${t.title}: ${t.assignee}, due ${t.date}${t.date<day()?" (overdue)":""}`)}/><List title="Completed care" items={family.tasks.filter(t=>t.doneBy).map(t=>`${t.title}, by ${t.doneBy}`)}/>
 <List title="Today’s schedule" items={family.schedules.filter(s=>s.date===day()).map(s=>`${s.time} ${s.title} (${s.caregiver})`)}/><List title="Latest activity" items={family.logs.slice(0,4).map(l=>`${l.title} (${l.by})`)}/></div></>;
}
export function Members(){
 const {members,user,setDb}=useStore();
 return <><h1 className="text-3xl font-bold">Family members</h1><p className="card">Invite code: <b>{user.code}</b>. A relative can use it under “Join family” on this browser.</p>
 {members.map(m=><div key={m.email} className="card flex justify-between"><span><b>{m.name}</b><p>{m.role}, {m.email}</p></span>{user.role==="Coordinator"&&m.email!==user.email&&<button className="text-red-700" onClick={()=>confirm(`Remove ${m.name}?`)&&setDb(d=>({...d,accounts:d.accounts.filter(a=>a.email!==m.email)}))}>Remove</button>}</div>)}</>;
}
export function Notifications(){
 const {family,user,change}=useStore();
 return <><h1 className="text-3xl font-bold">Notifications</h1><button className="btn" onClick={()=>change(f=>({notes:f.notes.map(n=>({...n,readBy:[...new Set([...n.readBy,user.email])]}))}))}>Mark all as read</button>
 {!family.notes.length&&<p>No notifications yet.</p>}{family.notes.map(n=><p key={n.id} className={`card ${n.readBy.includes(user.email)?"":"border-l-4 border-l-teal-700"}`}>{n.text}<span className="block text-sm text-slate-500">{n.date}</span></p>)}</>;
}
export function Reports(){
 const {family,members}=useStore(),data=members.map(m=>({name:m.name,done:family.tasks.filter(t=>t.doneBy===m.name).length}));
 const csv=()=>{const rows=[["Task","Assigned to","Due","Done by","Done on"],...family.tasks.map(t=>[t.title,t.assignee,t.date,t.doneBy,t.doneOn])];const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(v=>`"${String(v||"").replace(/^[=+@-]/,"'$&").replace(/"/g,'""')}"`).join(",")).join("\n")],{type:"text/csv"}));a.download="care-tasks.csv";a.click()};
 return <><h1 className="text-3xl font-bold">Activity reports</h1><div className="card h-80"><p>Completed tasks by family member</p><ResponsiveContainer height="90%"><BarChart data={data}><XAxis dataKey="name"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="done" fill="#115e59"/></BarChart></ResponsiveContainer></div><button className="btn" onClick={csv}>Export tasks to CSV</button></>;
}
