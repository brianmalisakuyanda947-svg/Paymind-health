"use client";
import { useState } from "react";
import { Activity, AlertCircle, ArrowUpRight, Bell, CheckCircle2, ChevronDown, ClipboardList, CreditCard, FileCheck2, FileText, LayoutDashboard, Menu, Search, ShieldCheck, Sparkles, Wallet, X } from "lucide-react";

type Tab = "Overview" | "Payments" | "Claims" | "Reconciliation" | "Exceptions" | "Recovery" | "Audit trail";
const nav: {label:Tab;icon:typeof LayoutDashboard}[] = [
 {label:"Overview",icon:LayoutDashboard},{label:"Payments",icon:CreditCard},{label:"Claims",icon:FileCheck2},{label:"Reconciliation",icon:Activity},{label:"Exceptions",icon:AlertCircle},{label:"Recovery",icon:Wallet},{label:"Audit trail",icon:ShieldCheck}
];
const money = (n:number) => new Intl.NumberFormat("en-ZM",{style:"currency",currency:"ZMW",maximumFractionDigits:0}).format(n);
const payments = [
 {ref:"NH-884201",payer:"NHIMA",invoice:"INV-1029",amount:18400,date:"07 Dec 2026",status:"Matched"},
 {ref:"MG-22091",payer:"Madison General",invoice:"INV-1026",amount:12650,date:"06 Dec 2026",status:"Underpaid"},
 {ref:"ZN-78014",payer:"Zambia National",invoice:"—",amount:9200,date:"06 Dec 2026",status:"Unmatched"},
 {ref:"NH-884177",payer:"NHIMA",invoice:"INV-1018",amount:24300,date:"05 Dec 2026",status:"Matched"},
 {ref:"AH-50123",payer:"Alliance Health",invoice:"INV-1011",amount:7800,date:"04 Dec 2026",status:"Matched"}
];
const claims = [
 {ref:"NH-CL-3901",id:"CLM-3091",patient:"Demo patient 01",payer:"NHIMA",amount:42600,age:19,status:"Action required"},
 {ref:"MG-CL-2208",id:"CLM-3088",patient:"Demo patient 02",payer:"Madison General",amount:31800,age:15,status:"Under review"},
 {ref:"NH-CL-3881",id:"CLM-3081",patient:"Demo patient 03",payer:"NHIMA",amount:26750,age:10,status:"Submitted"},
 {ref:"AH-CL-1176",id:"CLM-3076",patient:"Demo patient 04",payer:"Alliance Health",amount:18900,age:5,status:"Submitted"},
 {ref:"NH-CL-3869",id:"CLM-3069",patient:"Demo patient 05",payer:"NHIMA",amount:12400,age:3,status:"Paid"}
];
const exceptions = [
 {id:"EX-081",title:"Payment shortfall against invoice",category:"Underpayment",amount:12650,priority:"High",owner:"Finance team",status:"Open"},
 {id:"EX-079",title:"Unmatched payer remittance",category:"Unmatched payment",amount:9200,priority:"High",owner:"M. Banda",status:"In progress"},
 {id:"EX-076",title:"Claim documentation follow-up",category:"Claims",amount:42600,priority:"Medium",owner:"Claims team",status:"Open"},
 {id:"EX-072",title:"Potential duplicate invoice",category:"Duplicate",amount:5400,priority:"Low",owner:"Finance team",status:"Resolved"}
];
const trend = [{m:"Jul",b:72,c:61},{m:"Aug",b:78,c:65},{m:"Sep",b:74,c:67},{m:"Oct",b:86,c:70},{m:"Nov",b:91,c:78},{m:"Dec",b:96,c:83}];

function Badge({value}:{value:string}) {
 const cls = ["Matched","Paid","Resolved"].includes(value) ? "green" : ["Unmatched","Action required","Open","High"].includes(value) ? "red" : ["Underpaid","In progress","Medium"].includes(value) ? "amber" : "blue";
 return <span className={"badge "+cls}><i/>{value}</span>;
}
function Table({type}:{type:"payments"|"claims"|"exceptions"}) {
 if(type==="payments") return <section className="panel"><Heading title="Recent payments" sub="Latest payer receipts and matching status"/><div className="table-scroll"><table><thead><tr><th>Payment ref</th><th>Payer</th><th>Invoice</th><th>Amount</th><th>Status</th></tr></thead><tbody>{payments.map(p=><tr key={p.ref}><td><b>{p.ref}</b><small>{p.date}</small></td><td>{p.payer}</td><td>{p.invoice}</td><td className="amount">{money(p.amount)}</td><td><Badge value={p.status}/></td></tr>)}</tbody></table></div></section>;
 if(type==="claims") return <section className="panel"><Heading title="Insurance & NHIMA claims" sub="Track submitted claims, ageing and follow-up"/><div className="table-scroll"><table><thead><tr><th>Claim ref</th><th>Patient label</th><th>Payer</th><th>Amount</th><th>Age</th><th>Status</th></tr></thead><tbody>{claims.map(c=><tr key={c.id}><td><b>{c.ref}</b><small>{c.id}</small></td><td>{c.patient}</td><td>{c.payer}</td><td className="amount">{money(c.amount)}</td><td>{c.age} days</td><td><Badge value={c.status}/></td></tr>)}</tbody></table></div></section>;
 return <section className="panel"><Heading title="Exception management" sub="Investigate mismatches and record next actions"/><div className="table-scroll"><table><thead><tr><th>Exception</th><th>Category</th><th>Exposure</th><th>Priority</th><th>Owner</th><th>Status</th></tr></thead><tbody>{exceptions.map(e=><tr key={e.id}><td><b>{e.title}</b><small>{e.id}</small></td><td>{e.category}</td><td className="amount">{money(e.amount)}</td><td><Badge value={e.priority}/></td><td>{e.owner}</td><td><Badge value={e.status}/></td></tr>)}</tbody></table></div></section>;
}
function Heading({title,sub}:{title:string;sub:string}) { return <div className="panel-heading"><div><h2>{title}</h2><p>{sub}</p></div><span className="pill">Demo data</span></div>; }
function Metric({title,value,change,icon:Icon,tone="teal"}:{title:string;value:string;change:string;icon:typeof Wallet;tone?:string}) { return <article className="metric"><div className="metric-label">{title}<span className={"metric-icon "+tone}><Icon size={18}/></span></div><strong>{value}</strong><small><ArrowUpRight size={13}/>{change} <em>vs last month</em></small></article>; }

export default function Home() {
 const [active,setActive]=useState<Tab>("Overview"),[open,setOpen]=useState(false),[query,setQuery]=useState("");
 const results=payments.filter(p=>(p.ref+" "+p.payer+" "+p.invoice).toLowerCase().includes(query.toLowerCase()));
 const max=96;
 return <div className="shell">
  {open&&<button className="scrim" aria-label="Close menu" onClick={()=>setOpen(false)}><X/></button>}
  <aside className={"sidebar "+(open?"open":"")}><div className="brand"><span>P</span><div>PayMind <i>Health</i><small>FINANCE INTELLIGENCE</small></div></div>
   <p className="nav-label">WORKSPACE</p><div className="hospital"><b>LP</b><span><strong>Lusaka Premier Medical</strong><small>Demo hospital</small></span><ChevronDown size={15}/></div>
   <nav><p className="nav-label">FINANCE</p>{nav.map(({label,icon:Icon})=><button key={label} className={"nav-item "+(active===label?"selected":"")} onClick={()=>{setActive(label);setOpen(false);}}><Icon size={17}/>{label}{label==="Exceptions"&&<small>3</small>}</button>)}</nav>
   <div className="side-bottom"><div className="help"><Sparkles size={16}/><b>PayMind preview</b><p>Explore the demo workspace and sample finance records.</p></div><div className="profile"><b>FA</b><span><strong>Finance Admin</strong><small>Demo account</small></span></div></div>
  </aside>
  <main className="main"><header className="topbar"><button className="mobile-menu" onClick={()=>setOpen(true)} aria-label="Open menu"><Menu/></button><div className="crumb">PayMind <span>/</span> {active}</div><div className="top-actions"><label className="search"><Search size={15}/><input placeholder="Search payments..." value={query} onChange={e=>setQuery(e.target.value)}/></label><button className="bell" aria-label="Notifications"><Bell size={18}/></button><b className="avatar">FA</b></div></header>
   <div className="content"><div className="title-row"><div><p className="eyebrow">MONDAY, 7 DECEMBER 2026 <i/> DEMO ENVIRONMENT</p><h1>{active==="Overview"?"Financial overview":active}</h1><p className="subtitle">Monitor hospital cash flow, payer performance and revenue recovery in one place.</p></div><button className="date">Last 30 days <ChevronDown size={14}/></button></div>
   {query&&<p className="notice">{results.length} payment matches for “{query}” in demo data.</p>}
   {active==="Overview"&&<><div className="metrics"><Metric title="Total billed" value="K1.28m" change="+8.4%" icon={FileText}/><Metric title="Payments received" value="K946k" change="+6.2%" icon={CreditCard} tone="blue"/><Metric title="Outstanding claims" value="K384k" change="+3.1%" icon={ClipboardList} tone="amber"/><Metric title="Potential leakage" value="K72.6k" change="−4.8%" icon={AlertCircle} tone="purple"/></div>
    <div className="grid"><section className="panel"><Heading title="Revenue performance" sub="Billed revenue compared with collections"/><div className="legend"><span>■ Billed</span><span>■ Collected</span></div><div className="chart">{trend.map(t=><div className="bar-group" key={t.m}><div className="bars"><i style={{height:(t.b/max*100)+"%"}}/><i style={{height:(t.c/max*100)+"%"}}/></div><small>{t.m}</small></div>)}</div><div className="chart-foot">Collection rate <b>73.9%</b><span>+2.6% this period</span></div></section>
     <section className="panel"><Heading title="PayMind insights" sub="Illustrative signals from demo activity"/><div className="insight"><AlertCircle/><div><b>NHIMA claims need attention</b><p>3 claims have been outstanding for more than 14 days. Review documentation and follow up.</p><small>Claims ageing · High priority</small></div></div><div className="insight"><Activity/><div><b>Possible underpayment trend</b><p>Recent remittances show a K12,650 difference against billed amounts.</p><small>Payment reconciliation · Review</small></div></div><div className="insight"><CheckCircle2/><div><b>Recovery progress improving</b><p>Recorded recoveries increased in the latest reporting period.</p><small>Recovery ledger · Positive signal</small></div></div><p className="disclaimer">Demo insights only. Verify against source records before taking action.</p></section></div>
    <div className="grid lower"><Table type="payments"/><section className="panel"><Heading title="Priority work queue" sub="Items requiring finance team attention"/>{exceptions.filter(e=>e.status!=="Resolved").map(e=><div className="queue" key={e.id}><AlertCircle/><span><b>{e.title}</b><small>{e.id} · {e.owner}</small></span><strong>{money(e.amount)}</strong></div>)}</section></div></>}
   {active==="Payments"&&<Table type="payments"/>}{active==="Claims"&&<Table type="claims"/>}{active==="Exceptions"&&<Table type="exceptions"/>}
   {active==="Reconciliation"&&<div className="grid"><section className="panel"><Heading title="Reconciliation overview" sub="Payment matching and remittance control"/><div className="stats"><div><small>Matched payments</small><b>82%</b></div><div><small>Unmatched value</small><b>K9,200</b></div><div><small>Underpayments</small><b>4</b></div></div>{["Import payer remittance","Match payments to invoices","Resolve exceptions"].map((x,i)=><div className="step" key={x}><CheckCircle2/><span><b>{x}</b><small>{["Upload remittance files in the full workflow.","Review exact, partial and unmatched payment records.","Assign owners and document reconciliation outcomes."][i]}</small></span><Badge value={["Ready","In progress","Open"][i]}/></div>)}</section><section className="panel"><Heading title="Matching controls" sub="Illustrative operational checks"/><div className="insight"><ShieldCheck/><div><b>Reference validation</b><p>Compare payer references with submitted invoices.</p></div></div><div className="insight"><FileCheck2/><div><b>Duplicate receipt review</b><p>Flag repeated references for finance review.</p></div></div></section></div>}
   {active==="Recovery"&&<section className="panel"><Heading title="Revenue recovery ledger" sub="Track recovery actions, receipts and supporting evidence"/><div className="stats"><div><small>Potential exposure</small><b>K72,600</b></div><div><small>Recovered</small><b>K38,400</b></div><div><small>Recovery progress</small><b>52.9%</b></div></div><div className="progress"><span>Recovery against identified exposure</span><b>52.9%</b><div><i/></div></div><div className="step"><FileText/><span><b>Evidence and action history</b><small>Evidence, notes and recovery events are represented as read-only demo data.</small></span><Badge value="Demo"/></div></section>}
   {active==="Audit trail"&&<section className="panel"><Heading title="Audit trail" sub="Example activity history for the demo workspace"/>{["Payment PAY-2048 matched to invoice INV-1029","Claim CLM-3091 flagged for document follow-up","Exception EX-079 assigned to M. Banda","Recovery receipt recorded for demonstration"].map((x,i)=><div className="audit" key={x}><i/><span><b>{x}</b><small>{["Today, 09:42","Today, 09:16","Yesterday, 15:08","04 Dec 2026, 11:30"][i]} · Demo activity</small></span></div>)}</section>}
   <footer>PayMind Health · Finance intelligence for private hospitals <span><ShieldCheck size={13}/> Synthetic demo data only</span></footer>
   </div></main>
 </div>;
}
