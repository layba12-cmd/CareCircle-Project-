import {useState} from "react";
import {Navigate} from "react-router-dom";
import {useStore,hash,uid,blank} from "./store";
export default function Auth(){
 const {db,setDb,user,login}=useStore(),[mode,setMode]=useState("login"),[error,setError]=useState("");
 if(user)return <Navigate to="/" replace/>;
 const submit=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target)),email=v.email.trim().toLowerCase(),pass=await hash(v.password),found=db.accounts.find(a=>a.email===email);
 if(mode==="login")return found?.pass===pass?login(email,v.remember):setError("Incorrect email or password.");
 if(found)return setError("That email is already registered.");
 if(!/(?=.*[A-Za-z])(?=.*\d).{8,}/.test(v.password))return setError("Use 8 or more characters with a letter and a number.");
 if(v.password!==v.confirm)return setError("Passwords do not match.");
 const join=mode==="join",code=join?v.code.trim().toUpperCase():uid().toUpperCase(),name=v.name.trim();
 if(join&&!db.families[code])return setError("No family has that invite code.");
 if(!name||(!join&&!v.elder.trim()))return setError("Fill in all the names.");
 if(db.accounts.some(a=>a.code===code&&a.name.toLowerCase()===name.toLowerCase()))return setError("Someone in this family already uses that name.");
 setDb({accounts:[...db.accounts,{email,name,pass,code,role:join?"Member":"Coordinator"}],families:join?db.families:{...db.families,[code]:blank(v.elder.trim())}});login(email)};
 const F=(name,label,type="text")=><label className="block">{label}<input className="input" name={name} type={type} required/></label>;
 return <div className="grid min-h-screen md:grid-cols-2"><div className="flex flex-col justify-center bg-teal-900 p-10 text-white"><h1 className="text-4xl font-bold">CareCircle</h1><p className="mt-4 max-w-sm text-xl text-teal-100">Share the care. See who is doing what, and what has been done.</p><img src="img/family.svg" alt="Illustration of a family" className="mt-8 hidden max-w-md md:block"/></div>
 <form onSubmit={submit} className="m-auto w-full max-w-md space-y-3 p-6"><div className="flex gap-2">{[["login","Log in"],["create","New family"],["join","Join family"]].map(([k,t])=><button type="button" key={k} onClick={()=>{setMode(k);setError("")}} className={`flex-1 rounded-lg border p-2 ${mode===k?"bg-teal-800 text-white":""}`}>{t}</button>)}</div>
 {mode!=="login"&&F("name","Your name")}{mode==="create"&&F("elder","Name of the relative you care for")}{mode==="join"&&F("code","Family invite code")}
 {F("email","Email","email")}{F("password","Password","password")}{mode!=="login"&&F("confirm","Confirm password","password")}
 {mode==="login"&&<label className="flex gap-2"><input type="checkbox" name="remember"/>Remember me</label>}
 {error&&<p role="alert" className="text-red-700">{error}</p>}<button className="btn w-full">{mode==="login"?"Log in":"Create account"}</button>
 {mode==="login"&&<p className="text-sm text-slate-500">Demo: demo@care.pk or sibling@care.pk, password Demo@1234</p>}</form></div>;
}
