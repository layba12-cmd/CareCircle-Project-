import {createContext,useContext,useEffect,useState} from "react";
export const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString("en-CA")};
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
export const hash=async t=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,"0")).join("");
export const blank=elder=>({elder,tasks:[],schedules:[],appointments:[],logs:[],caregivers:[],notes:[]});
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
async function seed(){
 const pass=await hash("Demo@1234");
 return {accounts:[{email:"demo@care.pk",name:"Sara Ahmed",role:"Coordinator",code:"DEMO01",pass},{email:"sibling@care.pk",name:"Ali Ahmed",role:"Member",code:"DEMO01",pass}],
 families:{DEMO01:{...blank("Mrs. Nasreen Ahmed"),
 tasks:[{id:"t1",title:"Collect medicines",assignee:"Ali Ahmed",date:day()},{id:"t2",title:"Grocery shopping",assignee:"Sara Ahmed",date:day(1)}],
 schedules:[{id:"s1",title:"Morning care visit",date:day(),time:"09:00",caregiver:"Rubina Bibi"}],
 appointments:[{id:"a1",title:"Check-up with Dr. Imran",date:day(1),time:"16:00",place:"Clinic, F-8 Islamabad"}],
 logs:[{id:"l1",title:"Had breakfast and a short walk",date:day(),by:"Sara Ahmed"}],
 caregivers:[{id:"c1",title:"Rubina Bibi",phone:"0300 0000000",skill:"Daily assistance",availability:"Weekday mornings"}]}}};
}
const Ctx=createContext();
export const useStore=()=>useContext(Ctx);
export function Store({children}){
 const [db,setDb]=useState(()=>read("carecircle",null));
 const [email,setEmail]=useState(()=>sessionStorage.getItem("cc_me")||localStorage.getItem("cc_me"));
 useEffect(()=>{if(!db)seed().then(setDb)},[]);
 useEffect(()=>{if(db)localStorage.setItem("carecircle",JSON.stringify(db))},[db]);
 useEffect(()=>{const sync=e=>e.key==="carecircle"&&setDb(read("carecircle",null));addEventListener("storage",sync);return()=>removeEventListener("storage",sync)},[]);
 if(!db)return <p className="p-8">Loading…</p>;
 const user=db.accounts.find(a=>a.email===email),family=user&&db.families[user.code];
 const login=(e,remember)=>{sessionStorage.removeItem("cc_me");localStorage.removeItem("cc_me");if(e)(remember?localStorage:sessionStorage).setItem("cc_me",e);setEmail(e)};
 const change=(fn,note)=>setDb(d=>{const f=d.families[user.code];return{...d,families:{...d.families,[user.code]:{...f,...fn(f),notes:note?[{id:uid(),text:`${user.name} ${note}`,date:day(),readBy:[user.email]},...f.notes]:f.notes}}}});
 return <Ctx.Provider value={{db,setDb,user,family,login,change,members:user?db.accounts.filter(a=>a.code===user.code):[]}}>{children}</Ctx.Provider>;
}
