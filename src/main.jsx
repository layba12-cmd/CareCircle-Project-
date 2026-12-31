import {createRoot} from "react-dom/client";
import {HashRouter,Routes,Route,NavLink,Navigate,Outlet} from "react-router-dom";
import {Home,CheckSquare,CalendarDays,Stethoscope,NotebookPen,HeartHandshake,Users,Bell,BarChart3,Pill,Activity,Siren,Moon} from "lucide-react";
import {Store,useStore} from "./store";
import Auth from "./Auth";
import Welcome from "./Welcome";
import {Dashboard,Records,Members,Notifications,Reports} from "./Pages";
import {Medications,Wellbeing,Emergency} from "./More";
import "./index.css";
const toggleTheme=()=>{const d=document.documentElement.classList.toggle("dark");localStorage.setItem("cc_theme",d?"dark":"light")};
if(localStorage.getItem("cc_theme")==="dark")document.documentElement.classList.add("dark");
const pages=[["/","Family dashboard",Home,<Dashboard/>],["/medications","Medicines",Pill,<Medications/>],["/wellbeing","Wellbeing",Activity,<Wellbeing/>],["/emergency","Emergency card",Siren,<Emergency/>],["/tasks","Tasks",CheckSquare],["/schedules","Care schedules",CalendarDays],["/appointments","Appointments",Stethoscope],["/logs","Activity log",NotebookPen],["/caregivers","Caregivers",HeartHandshake],["/members","Family",Users,<Members/>],["/notifications","Notifications",Bell,<Notifications/>],["/reports","Reports",BarChart3,<Reports/>]];
function Layout(){
 const {user,family,login}=useStore();
 if(!user)return <Navigate to="/welcome" replace/>;
 const unread=family.notes.filter(n=>!n.readBy.includes(user.email)).length;
 return <div className="min-h-screen md:flex"><aside className="bg-gradient-to-b from-teal-950 to-teal-800 p-4 text-teal-50 md:w-64 md:shrink-0"><b className="text-2xl">CareCircle</b><nav className="mt-4 flex gap-1 overflow-x-auto md:flex-col">{pages.map(([to,t,I])=><NavLink end key={to} to={to} className={({isActive})=>`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 ${isActive?"bg-teal-700":"hover:bg-teal-800"}`}><I size={18}/>{t}{to==="/notifications"&&unread>0&&<span className="rounded-full bg-amber-300 px-2 text-sm text-black">{unread}</span>}</NavLink>)}</nav><p className="mt-4">{user.name} ({user.role})</p><button className="underline" onClick={()=>login(null)}>Log out</button></aside><div className="min-w-0 flex-1"><header className="flex items-center justify-between gap-3 px-4 pt-4 md:px-8"><p>Welcome, <b>{user.name}</b></p><button className="card !p-2" aria-label="Toggle dark mode" onClick={toggleTheme}><Moon size={18}/></button></header><main className="space-y-4 p-4 md:p-8"><Outlet/></main></div></div>;
}
createRoot(document.getElementById("root")).render(<Store><HashRouter><Routes><Route path="/welcome" element={<Welcome/>}/><Route path="/login" element={<Auth/>}/><Route element={<Layout/>}>{pages.map(([p,,,el])=><Route key={p} path={p} element={el||<Records key={p} type={p.slice(1)}/>}/>)}</Route><Route path="*" element={<Navigate to="/"/>}/></Routes></HashRouter></Store>);
