import { useState, useMemo, useEffect, useRef } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const CATEGORIES = ["Food","Transport","Shopping","Health","Entertainment","SIP","Utilities","Education","Travel","Other"];
const CAT_COLORS = { Food:"#FF6B6B",Transport:"#FFD93D",Shopping:"#4D96FF",Health:"#6BCB77",Entertainment:"#C77DFF",SIP:"#00C9A7",Utilities:"#FF9A3C",Education:"#F72585",Travel:"#4CC9F0",Other:"#7B2FBE" };
const CAT_ICONS  = { Food:"🍔",Transport:"🚌",Shopping:"🛍️",Health:"💊",Entertainment:"🎬",SIP:"📈",Utilities:"⚡",Education:"📚",Travel:"✈️",Other:"💳" };
const SIP_FUNDS  = ["Mirae Asset Large Cap","Axis Bluechip","Parag Parikh Flexi Cap","HDFC Mid-Cap","SBI Small Cap","Kotak Emerging Equity","Quant Active Fund","DSP Tax Saver","ICICI Pru Bluechip","Nippon India Growth"];

const inp = (border) => ({ width:"100%",padding:"11px 14px",background:"rgba(255,255,255,0.07)",border:`1px solid ${border||"rgba(255,255,255,0.15)"}`,borderRadius:14,color:"#fff",fontFamily:"Nunito",fontSize:14,outline:"none",boxSizing:"border-box" });
const lbl = { color:"rgba(255,255,255,0.5)",fontSize:11,fontWeight:700,marginBottom:5,display:"block",letterSpacing:0.5 };

/* ── Alert levels ── */
function getBudgetStatus(pct, balance) {
  if (balance < 0)          return { level:"danger",  color:"#FF2D55", bg:"#FF2D5520", icon:"🚨", label:"OVER BUDGET!" };
  if (pct >= 90)            return { level:"critical", color:"#FF6B6B", bg:"#FF6B6B20", icon:"⛔", label:"CRITICAL - Budget Almost Gone!" };
  if (pct >= 75)            return { level:"warning",  color:"#FF9A3C", bg:"#FF9A3C20", icon:"⚠️", label:"WARNING - Budget Running Low" };
  if (pct >= 50)            return { level:"caution",  color:"#FFD93D", bg:"#FFD93D20", icon:"💛", label:"CAUTION - Half Budget Used" };
  return                           { level:"safe",     color:"#6BCB77", bg:"#6BCB7720", icon:"✅", label:"You're on track!" };
}

/* ── Animated Alert Banner ── */
function AlertBanner({ status, balance, pct, name }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => { setVisible(true); }, [status.level]);
  if (!visible) return null;

  const msgs = {
    danger:   [`🚨 Hey ${name}, you've OVERSPENT by ₹${Math.abs(balance).toLocaleString()}!`, "You are in the RED zone. Stop spending immediately!"],
    critical: [`⛔ ${name}, only ₹${balance.toLocaleString()} left!`, `You've used ${pct.toFixed(0)}% of your budget. Slow down!`],
    warning:  [`⚠️ Budget Alert! ${pct.toFixed(0)}% used`, `₹${balance.toLocaleString()} remaining this month.`],
    caution:  [`💛 Heads up! Half your budget is used`, `Keep an eye on your spending, ${name}.`],
    safe:     null,
  };
  const msg = msgs[status.level];
  if (!msg) return null;

  return (
    <div style={{ background: status.bg, border: `1.5px solid ${status.color}`, borderRadius: 16, padding: "12px 14px", marginBottom: 12, display: "flex", alignItems: "flex-start", gap: 10, position: "relative", animation: "slideIn 0.4s ease" }}>
      <style>{`@keyframes slideIn{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.6}} .pulse{animation:pulse 1.5s infinite;}`}</style>
      <div style={{ fontSize: 22, flexShrink: 0 }} className={status.level === "danger" ? "pulse" : ""}>{status.icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ color: status.color, fontWeight: 900, fontSize: 13 }}>{msg[0]}</div>
        <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, marginTop: 2 }}>{msg[1]}</div>
      </div>
      <div onClick={() => setVisible(false)} style={{ color: "rgba(255,255,255,0.3)", cursor: "pointer", fontSize: 16, lineHeight: 1 }}>✕</div>
    </div>
  );
}

/* ── Pop-up Alert Modal (triggers on save) ── */
function AlertModal({ status, balance, pct, name, onClose }) {
  if (status.level === "safe" || status.level === "caution") return null;
  return (
    <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",backdropFilter:"blur(14px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999,padding:24 }}>
      <div style={{ background:`linear-gradient(135deg,${status.bg},rgba(255,255,255,0.04))`,border:`2px solid ${status.color}`,borderRadius:28,padding:30,maxWidth:340,width:"100%",textAlign:"center",boxShadow:`0 0 60px ${status.color}40` }}>
        <div style={{ fontSize:56,marginBottom:12,animation:"pulse 1s infinite" }} className="pulse">{status.icon}</div>
        <div style={{ color:status.color,fontWeight:900,fontSize:20,marginBottom:8 }}>
          {status.level==="danger" ? "YOU'RE IN DEFICIT!" : "BUDGET ALERT!"}
        </div>

        {status.level === "danger" ? (
          <>
            <div style={{ color:"#fff",fontSize:32,fontWeight:900,marginBottom:4 }}>
              -₹{Math.abs(balance).toLocaleString()}
            </div>
            <div style={{ color:"rgba(255,255,255,0.55)",fontSize:13,marginBottom:16,lineHeight:1.5 }}>
              {name}, your expenses have <b style={{color:"#FF2D55"}}>exceeded your budget</b>.<br/>You are in the <b style={{color:"#FF2D55"}}>NEGATIVE ZONE</b>.
            </div>
            <div style={{ background:"rgba(255,45,85,0.15)",borderRadius:14,padding:"12px 16px",marginBottom:20,border:"1px solid rgba(255,45,85,0.3)" }}>
              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6 }}>
                <span style={{ color:"rgba(255,255,255,0.5)",fontSize:12 }}>Monthly Budget</span>
                <span style={{ color:"#4D96FF",fontWeight:800,fontSize:12 }}>₹{parseFloat(window._budget||0).toLocaleString()}</span>
              </div>
              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6 }}>
                <span style={{ color:"rgba(255,255,255,0.5)",fontSize:12 }}>Total Spent</span>
                <span style={{ color:"#FF6B6B",fontWeight:800,fontSize:12 }}>₹{(parseFloat(window._budget||0)+balance).toLocaleString()}</span>
              </div>
              <div style={{ borderTop:"1px solid rgba(255,255,255,0.1)",paddingTop:6,display:"flex",justifyContent:"space-between" }}>
                <span style={{ color:"rgba(255,255,255,0.5)",fontSize:12 }}>Balance</span>
                <span style={{ color:"#FF2D55",fontWeight:900,fontSize:14 }}>-₹{Math.abs(balance).toLocaleString()}</span>
              </div>
            </div>
          </>
        ) : (
          <>
            <div style={{ color:"#fff",fontSize:26,fontWeight:900,marginBottom:4 }}>{pct.toFixed(0)}% Used</div>
            <div style={{ color:"rgba(255,255,255,0.55)",fontSize:13,marginBottom:16,lineHeight:1.5 }}>
              Only <b style={{color:status.color}}>₹{balance.toLocaleString()}</b> left this month, {name}.<br/>You're approaching your budget limit fast!
            </div>
          </>
        )}

        <button onClick={onClose} style={{ width:"100%",padding:13,background:`linear-gradient(135deg,${status.color},${status.color}cc)`,border:"none",borderRadius:14,color:"#fff",fontFamily:"Nunito",fontWeight:900,fontSize:15,cursor:"pointer",boxShadow:`0 4px 20px ${status.color}50` }}>
          {status.level==="danger" ? "I'll Be Careful 🙏" : "Got It, Will Control 💪"}
        </button>
      </div>
    </div>
  );
}

export default function ExpenseTracker() {
  const [screen, setScreen] = useState("setup");
  const [budget, setBudget] = useState({ monthly:"", name:"" });
  const [expenses, setExpenses] = useState([]);
  const [sips, setSips] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddSIP, setShowAddSIP] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [filterCat, setFilterCat] = useState("All");
  const [errors, setErrors] = useState({});
  const prevLevelRef = useRef("safe");

  const [newExpense, setNewExpense] = useState({ name:"",amount:"",category:"Food",date:new Date().toISOString().split("T")[0],note:"" });
  const [newSIP, setNewSIP] = useState({ fund:SIP_FUNDS[0],amount:"",monthsInvested:"",expectedReturn:"",startDate:new Date().toISOString().split("T")[0] });

  const monthlyBudget = parseFloat(budget.monthly) || 0;
  const totalExpenses  = useMemo(() => expenses.reduce((s,e)=>s+e.amount,0),[expenses]);
  const totalSIPMonthly= useMemo(() => sips.reduce((s,e)=>s+e.amount,0),[sips]);
  const balance        = monthlyBudget - totalExpenses - totalSIPMonthly;   // can be negative!
  const budgetUsedPct  = monthlyBudget ? ((totalExpenses+totalSIPMonthly)/monthlyBudget)*100 : 0;
  const status         = getBudgetStatus(budgetUsedPct, balance);

  // Store budget for use in AlertModal
  useEffect(() => { window._budget = monthlyBudget; }, [monthlyBudget]);

  // Auto-show modal when level worsens
  useEffect(() => {
    const order = ["safe","caution","warning","critical","danger"];
    const prev  = order.indexOf(prevLevelRef.current);
    const curr  = order.indexOf(status.level);
    if (curr > prev && curr >= 2) setShowAlertModal(true);
    prevLevelRef.current = status.level;
  }, [status.level]);

  const catData = useMemo(()=>CATEGORIES.map(c=>({ name:c, value:expenses.filter(e=>e.category===c).reduce((s,e)=>s+e.amount,0) })).filter(d=>d.value>0),[expenses]);
  const sipInvested     = useMemo(()=>sips.reduce((s,e)=>s+e.amount*e.monthsInvested,0),[sips]);
  const sipCurrentValue = useMemo(()=>sips.reduce((s,e)=>s+e.amount*e.monthsInvested*(1+e.expectedReturn/100),0),[sips]);
  const sipGain         = sipCurrentValue - sipInvested;
  const filteredExpenses= filterCat==="All" ? expenses : expenses.filter(e=>e.category===filterCat);

  const monthlyChartData = useMemo(()=>{
    const map={};
    expenses.forEach(e=>{ const m=e.date.slice(0,7); map[m]=(map[m]||0)+e.amount; });
    return Object.entries(map).sort().slice(-6).map(([m,v])=>({ month:new Date(m+"-01").toLocaleString("default",{month:"short"}), expenses:v, budget:monthlyBudget, sip:totalSIPMonthly }));
  },[expenses,monthlyBudget,totalSIPMonthly]);

  const validate=(rules)=>{ const e={}; rules.forEach(([k,v,msg])=>{ if(v) e[k]=msg; }); setErrors(e); return Object.keys(e).length===0; };

  const addExpense=()=>{
    if(!validate([["ename",!newExpense.name.trim(),"Name required"],["eamount",!newExpense.amount||parseFloat(newExpense.amount)<=0,"Enter valid amount"],["edate",!newExpense.date,"Pick a date"]])) return;
    setExpenses(p=>[{ ...newExpense,id:Date.now(),amount:parseFloat(newExpense.amount) },...p]);
    setNewExpense({ name:"",amount:"",category:"Food",date:new Date().toISOString().split("T")[0],note:"" });
    setErrors({}); setShowAddExpense(false);
  };

  const addSIP=()=>{
    if(!validate([["samount",!newSIP.amount||parseFloat(newSIP.amount)<=0,"Enter amount"],["smonths",!newSIP.monthsInvested||parseInt(newSIP.monthsInvested)<=0,"Enter months"],["sreturn",newSIP.expectedReturn===""||parseFloat(newSIP.expectedReturn)<0,"Enter return %"]])) return;
    setSips(p=>[{ ...newSIP,id:Date.now(),amount:parseFloat(newSIP.amount),monthsInvested:parseInt(newSIP.monthsInvested),expectedReturn:parseFloat(newSIP.expectedReturn) },...p]);
    setNewSIP({ fund:SIP_FUNDS[0],amount:"",monthsInvested:"",expectedReturn:"",startDate:new Date().toISOString().split("T")[0] });
    setErrors({}); setShowAddSIP(false);
  };

  const delExp=(id)=>{ setExpenses(p=>p.filter(e=>e.id!==id)); setShowDeleteConfirm(null); };
  const delSIP=(id)=>setSips(p=>p.filter(s=>s.id!==id));
  const curMonth=new Date().toLocaleString("default",{month:"long",year:"numeric"});

  /* Bar color per bar - goes red if > budget */
  const BarColoredCell = ({x,y,width,height,value}) => {
    const fill = value > monthlyBudget ? "#FF2D55" : "#FF6B6B";
    return <rect x={x} y={y} width={width} height={height} fill={fill} rx={5}/>;
  };

  // ─── SETUP ───
  if(screen==="setup") return (
    <div style={{fontFamily:"'Nunito',sans-serif",background:"linear-gradient(135deg,#0f0c29,#302b63,#24243e)",minHeight:"100vh",display:"flex",justifyContent:"center",alignItems:"center",padding:20}}>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap" rel="stylesheet"/>
      <div style={{width:360,background:"rgba(255,255,255,0.05)",backdropFilter:"blur(20px)",borderRadius:32,border:"1px solid rgba(255,255,255,0.1)",padding:32,boxShadow:"0 25px 60px rgba(0,0,0,0.5)"}}>
        <div style={{textAlign:"center",marginBottom:32}}>
          <div style={{fontSize:52,marginBottom:8}}>💰</div>
          <div style={{color:"#fff",fontSize:26,fontWeight:900}}>MoneyMap</div>
          <div style={{color:"rgba(255,255,255,0.4)",fontSize:13,marginTop:4}}>Smart expense & SIP tracker with budget alerts</div>
        </div>
        <div style={{marginBottom:18}}>
          <label style={lbl}>YOUR NAME</label>
          <input type="text"  value={budget.name}
            onChange={e=>{setBudget(p=>({...p,name:e.target.value}));setErrors(p=>({...p,name:""}));}}
            style={inp(errors.name?"#FF6B6B":null)}/>
          {errors.name&&<div style={{color:"#FF6B6B",fontSize:11,marginTop:4}}>⚠ {errors.name}</div>}
        </div>
        <div style={{marginBottom:28}}>
          <label style={lbl}>MONTHLY BUDGET (₹)</label>
          <input type="number" placeholder="e.g. 50000" value={budget.monthly}
            onChange={e=>{setBudget(p=>({...p,monthly:e.target.value}));setErrors(p=>({...p,monthly:""}));}}
            style={inp(errors.monthly?"#FF6B6B":null)}/>
          {errors.monthly&&<div style={{color:"#FF6B6B",fontSize:11,marginTop:4}}>⚠ {errors.monthly}</div>}
        </div>
        <button onClick={()=>{
          if(!validate([["name",!budget.name.trim(),"Please enter your name"],["monthly",!budget.monthly||parseFloat(budget.monthly)<=0,"Enter a valid budget"]])) return;
          setScreen("main");
        }} style={{width:"100%",padding:15,background:"linear-gradient(135deg,#FF6B6B,#C77DFF)",border:"none",borderRadius:16,color:"#fff",fontFamily:"Nunito",fontWeight:900,fontSize:16,cursor:"pointer",boxShadow:"0 6px 20px rgba(255,107,107,0.4)"}}>
          Start Tracking →
        </button>
        <div style={{display:"flex",justifyContent:"center",gap:20,marginTop:24}}>
          {[["🧾","Log Expenses"],["📈","Track SIPs"],["🚨","Budget Alerts"]].map(([ic,lb])=>(
            <div key={lb} style={{textAlign:"center"}}>
              <div style={{fontSize:20}}>{ic}</div>
              <div style={{color:"rgba(255,255,255,0.3)",fontSize:10,marginTop:3}}>{lb}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ─── MAIN APP ───
  return (
    <div style={{fontFamily:"'Nunito',sans-serif",background:"linear-gradient(135deg,#0f0c29,#302b63,#24243e)",minHeight:"100vh",display:"flex",justifyContent:"center",alignItems:"flex-start",padding:"20px 0"}}>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap" rel="stylesheet"/>
      <style>{`
        @keyframes slideIn{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}
        @keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
        @keyframes glow{0%,100%{box-shadow:0 0 10px #FF2D5560}50%{box-shadow:0 0 30px #FF2D5599}}
        .pulse{animation:pulse 1.2s infinite}
        .shake{animation:shake 0.6s ease}
        .glow{animation:glow 2s infinite}
      `}</style>

      {/* ALERT MODAL */}
      {showAlertModal && <AlertModal status={status} balance={balance} pct={budgetUsedPct} name={budget.name} onClose={()=>setShowAlertModal(false)}/>}

      <div style={{width:390,minHeight:"90vh",background:"rgba(255,255,255,0.04)",backdropFilter:"blur(20px)",borderRadius:32,border:`1px solid ${balance<0?"#FF2D5550":"rgba(255,255,255,0.1)"}`,overflow:"hidden",boxShadow:balance<0?"0 0 40px rgba(255,45,85,0.3)":"0 25px 60px rgba(0,0,0,0.5)",position:"relative",transition:"all 0.4s"}} className={balance<0?"glow":""}>

        {/* HEADER */}
        <div style={{background:balance<0?"linear-gradient(135deg,#FF2D5530,#FF6B6B20)":"linear-gradient(135deg,#FF6B6B18,#C77DFF18)",padding:"22px 22px 14px",borderBottom:`1px solid ${balance<0?"rgba(255,45,85,0.3)":"rgba(255,255,255,0.07)"}`,transition:"all 0.4s"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div>
              <div style={{color:"rgba(255,255,255,0.4)",fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase"}}>{curMonth}</div>
              <div style={{color:"#fff",fontSize:18,fontWeight:900,marginTop:1}}>👋 Hey, {budget.name}!</div>
            </div>
            <div style={{display:"flex",gap:8}}>
              <div onClick={()=>setShowAlertModal(true)} title="View Budget Status" style={{background:`linear-gradient(135deg,${status.color},${status.color}aa)`,borderRadius:50,width:38,height:38,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,cursor:"pointer",boxShadow:`0 4px 12px ${status.color}50`}} className={balance<0?"pulse":""}>
                {status.icon}
              </div>
              <div onClick={()=>{setErrors({});setShowAddSIP(true);}} title="Add SIP" style={{background:"linear-gradient(135deg,#00C9A7,#4CC9F0)",borderRadius:50,width:38,height:38,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,cursor:"pointer",boxShadow:"0 4px 12px rgba(0,201,167,0.4)"}}>📈</div>
              <div onClick={()=>{setErrors({});setShowAddExpense(true);}} title="Add Expense" style={{background:"linear-gradient(135deg,#FF6B6B,#C77DFF)",borderRadius:50,width:38,height:38,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:900,color:"#fff",cursor:"pointer",boxShadow:"0 4px 12px rgba(255,107,107,0.4)"}}>+</div>
            </div>
          </div>

          {/* Budget Progress Bar */}
          <div style={{marginTop:14}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
              <span style={{color:"rgba(255,255,255,0.45)",fontSize:11}}>
                ₹{(totalExpenses+totalSIPMonthly).toLocaleString()} {balance<0?"OVER":"of"} ₹{monthlyBudget.toLocaleString()}
              </span>
              <span style={{color:status.color,fontSize:11,fontWeight:900}}>{Math.round(budgetUsedPct)}% {balance<0?"⚠️":""}</span>
            </div>
            <div style={{height:10,background:"rgba(255,255,255,0.08)",borderRadius:5,overflow:"visible",position:"relative"}}>
              {/* Normal fill up to 100% */}
              <div style={{height:"100%",borderRadius:5,background:balance<0?"linear-gradient(90deg,#FF2D55,#FF6B35)":budgetUsedPct>=90?"linear-gradient(90deg,#FF6B6B,#F72585)":budgetUsedPct>=75?"linear-gradient(90deg,#FF9A3C,#FFD93D)":"linear-gradient(90deg,#6BCB77,#4CC9F0)",width:`${Math.min(100,budgetUsedPct)}%`,transition:"width 0.5s,background 0.4s"}}/>
              {/* Overflow indicator */}
              {balance<0&&<div style={{position:"absolute",right:0,top:-3,height:16,width:6,background:"#FF2D55",borderRadius:3,animation:"pulse 0.8s infinite"}}/>}
            </div>
            {balance<0&&<div style={{color:"#FF2D55",fontSize:10,fontWeight:800,marginTop:3}}>🚨 EXCEEDED BUDGET BY ₹{Math.abs(balance).toLocaleString()}</div>}
          </div>

          {/* Summary Cards */}
          <div style={{display:"flex",gap:8,marginTop:12}}>
            {[
              { label:"Spent",   val:`₹${totalExpenses.toLocaleString()}`,      color:"#FF6B6B" },
              { label:"SIP/mo",  val:`₹${totalSIPMonthly.toLocaleString()}`,     color:"#00C9A7" },
              { label:balance<0?"Deficit":"Remaining", val:balance<0?`-₹${Math.abs(balance).toLocaleString()}`:`₹${balance.toLocaleString()}`, color:balance<0?"#FF2D55":"#FFD93D" },
            ].map(c=>(
              <div key={c.label} style={{flex:1,background:balance<0&&c.label==="Deficit"?"rgba(255,45,85,0.15)":"rgba(255,255,255,0.06)",borderRadius:12,padding:"9px 6px",textAlign:"center",border:`1px solid ${c.color}30`,transition:"all 0.4s"}} className={balance<0&&c.label==="Deficit"?"pulse":""}>
                <div style={{color:c.color,fontSize:12,fontWeight:900}}>{c.val}</div>
                <div style={{color:"rgba(255,255,255,0.4)",fontSize:9,marginTop:1}}>{c.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* TABS */}
        <div style={{display:"flex",padding:"10px 14px",gap:5}}>
          {["dashboard","expenses","sip","analytics"].map(tab=>(
            <button key={tab} onClick={()=>setActiveTab(tab)} style={{flex:1,background:activeTab===tab?"linear-gradient(135deg,#FF6B6B,#C77DFF)":"rgba(255,255,255,0.07)",border:"none",borderRadius:20,color:activeTab===tab?"#fff":"rgba(255,255,255,0.45)",fontFamily:"Nunito",fontWeight:700,fontSize:11,padding:"7px 4px",cursor:"pointer",textTransform:"capitalize",boxShadow:activeTab===tab?"0 4px 12px rgba(255,107,107,0.3)":"none"}}>
              {tab}
            </button>
          ))}
        </div>

        {/* CONTENT */}
        <div style={{padding:"0 16px 24px",overflowY:"auto",maxHeight:"calc(100vh - 290px)"}}>

          {/* ── DASHBOARD ── */}
          {activeTab==="dashboard"&&(
            <div>
              {/* Alert Banner */}
              {expenses.length>0&&<AlertBanner status={status} balance={balance} pct={budgetUsedPct} name={budget.name}/>}

              {/* Negative Balance Big Card */}
              {balance<0&&(
                <div style={{background:"linear-gradient(135deg,#FF2D55,#C0392B)",borderRadius:20,padding:18,marginBottom:14,boxShadow:"0 8px 30px rgba(255,45,85,0.4)",textAlign:"center"}} className="shake">
                  <div style={{color:"rgba(255,255,255,0.7)",fontSize:12,fontWeight:700,letterSpacing:1}}>CURRENT BALANCE</div>
                  <div style={{color:"#fff",fontSize:38,fontWeight:900,margin:"6px 0"}}>-₹{Math.abs(balance).toLocaleString()}</div>
                  <div style={{color:"rgba(255,255,255,0.7)",fontSize:12}}>You are ₹{Math.abs(balance).toLocaleString()} over your budget!</div>
                  <div style={{background:"rgba(0,0,0,0.2)",borderRadius:12,padding:"10px 14px",marginTop:12,display:"flex",justifyContent:"space-around"}}>
                    <div style={{textAlign:"center"}}>
                      <div style={{color:"rgba(255,255,255,0.6)",fontSize:10}}>Budget</div>
                      <div style={{color:"#FFD93D",fontWeight:800,fontSize:13}}>₹{monthlyBudget.toLocaleString()}</div>
                    </div>
                    <div style={{width:1,background:"rgba(255,255,255,0.2)"}}/>
                    <div style={{textAlign:"center"}}>
                      <div style={{color:"rgba(255,255,255,0.6)",fontSize:10}}>Total Spent</div>
                      <div style={{color:"#fff",fontWeight:800,fontSize:13}}>₹{(totalExpenses+totalSIPMonthly).toLocaleString()}</div>
                    </div>
                    <div style={{width:1,background:"rgba(255,255,255,0.2)"}}/>
                    <div style={{textAlign:"center"}}>
                      <div style={{color:"rgba(255,255,255,0.6)",fontSize:10}}>Deficit</div>
                      <div style={{color:"#FF6B6B",fontWeight:900,fontSize:13}}>-₹{Math.abs(balance).toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              )}

              {expenses.length===0&&sips.length===0?(
                <div style={{textAlign:"center",padding:"40px 20px"}}>
                  <div style={{fontSize:54,marginBottom:12}}>📭</div>
                  <div style={{color:"#fff",fontWeight:800,fontSize:16}}>Nothing here yet!</div>
                  <div style={{color:"rgba(255,255,255,0.4)",fontSize:13,marginTop:6,lineHeight:1.6}}>Tap <b style={{color:"#FF6B6B"}}>+</b> to add your first expense<br/>or <b style={{color:"#00C9A7"}}>📈</b> to set up a SIP</div>
                </div>
              ):(
                <>
                  {catData.length>0&&(
                    <div style={{background:"rgba(255,255,255,0.05)",borderRadius:20,padding:16,marginBottom:14,border:"1px solid rgba(255,255,255,0.08)"}}>
                      <div style={{color:"#fff",fontWeight:800,fontSize:14,marginBottom:6}}>📊 Spending Breakdown</div>
                      <ResponsiveContainer width="100%" height={160}>
                        <PieChart>
                          <Pie data={catData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value">
                            {catData.map((entry,i)=><Cell key={i} fill={CAT_COLORS[entry.name]}/>)}
                          </Pie>
                          <Tooltip formatter={(v)=>`₹${v.toLocaleString()}`} contentStyle={{background:"#1a1a2e",border:"none",borderRadius:10,color:"#fff"}}/>
                        </PieChart>
                      </ResponsiveContainer>
                      <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
                        {catData.map(d=>(
                          <div key={d.name} style={{display:"flex",alignItems:"center",gap:4}}>
                            <div style={{width:7,height:7,borderRadius:"50%",background:CAT_COLORS[d.name]}}/>
                            <span style={{color:"rgba(255,255,255,0.5)",fontSize:10}}>{d.name} ₹{d.value.toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {sips.length>0&&(
                    <div style={{background:"linear-gradient(135deg,#00C9A720,#4CC9F020)",borderRadius:20,padding:14,marginBottom:14,border:"1px solid #00C9A730"}}>
                      <div style={{color:"#00C9A7",fontWeight:800,fontSize:14,marginBottom:10}}>🌱 SIP Portfolio</div>
                      <div style={{display:"flex",gap:8}}>
                        {[{label:"Invested",val:`₹${sipInvested.toLocaleString()}`,c:"#FFD93D"},{label:"Current",val:`₹${Math.round(sipCurrentValue).toLocaleString()}`,c:"#00C9A7"},{label:"Gain",val:`+₹${Math.round(sipGain).toLocaleString()}`,c:"#6BCB77"}].map(s=>(
                          <div key={s.label} style={{flex:1,textAlign:"center"}}>
                            <div style={{color:s.c,fontWeight:800,fontSize:11}}>{s.val}</div>
                            <div style={{color:"rgba(255,255,255,0.4)",fontSize:9,marginTop:2}}>{s.label}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {expenses.length>0&&(
                    <>
                      <div style={{color:"#fff",fontWeight:800,fontSize:14,marginBottom:8}}>🕐 Recent Transactions</div>
                      {expenses.slice(0,5).map(e=>(
                        <div key={e.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:"rgba(255,255,255,0.05)",borderRadius:14,padding:"11px 13px",marginBottom:7,border:`1px solid ${CAT_COLORS[e.category]}20`}}>
                          <div style={{display:"flex",alignItems:"center",gap:10}}>
                            <div style={{width:34,height:34,borderRadius:10,background:`${CAT_COLORS[e.category]}25`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>{CAT_ICONS[e.category]}</div>
                            <div>
                              <div style={{color:"#fff",fontWeight:700,fontSize:13}}>{e.name}</div>
                              <div style={{color:"rgba(255,255,255,0.35)",fontSize:10}}>{e.category} · {e.date}</div>
                            </div>
                          </div>
                          <div style={{color:CAT_COLORS[e.category],fontWeight:800,fontSize:14}}>₹{e.amount.toLocaleString()}</div>
                        </div>
                      ))}
                    </>
                  )}
                </>
              )}
            </div>
          )}

          {/* ── EXPENSES ── */}
          {activeTab==="expenses"&&(
            <div>
              <div style={{display:"flex",gap:5,overflowX:"auto",paddingBottom:4,marginBottom:12}}>
                {["All",...CATEGORIES].map(cat=>(
                  <button key={cat} onClick={()=>setFilterCat(cat)} style={{flex:"0 0 auto",background:filterCat===cat?(CAT_COLORS[cat]||"#FF6B6B"):"rgba(255,255,255,0.07)",border:"none",borderRadius:16,color:"#fff",fontFamily:"Nunito",fontWeight:700,fontSize:10,padding:"5px 10px",cursor:"pointer"}}>
                    {cat==="All"?"🗂 All":CAT_ICONS[cat]+" "+cat}
                  </button>
                ))}
              </div>
              {filteredExpenses.length===0?(
                <div style={{textAlign:"center",padding:"30px 20px"}}>
                  <div style={{fontSize:40,marginBottom:8}}>{filterCat==="All"?"🗂️":CAT_ICONS[filterCat]}</div>
                  <div style={{color:"rgba(255,255,255,0.4)",fontSize:13}}>{filterCat==="All"?"No expenses yet. Tap + to add!":"No "+filterCat+" expenses yet."}</div>
                </div>
              ):filteredExpenses.map(e=>(
                <div key={e.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:"rgba(255,255,255,0.05)",borderRadius:14,padding:"12px 13px",marginBottom:8,border:`1px solid ${CAT_COLORS[e.category]}20`}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:34,height:34,borderRadius:10,background:`${CAT_COLORS[e.category]}25`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>{CAT_ICONS[e.category]}</div>
                    <div>
                      <div style={{color:"#fff",fontWeight:700,fontSize:13}}>{e.name}</div>
                      <div style={{color:"rgba(255,255,255,0.35)",fontSize:10}}>{e.date}{e.note?" · "+e.note:""}</div>
                    </div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{color:CAT_COLORS[e.category],fontWeight:800,fontSize:13}}>₹{e.amount.toLocaleString()}</div>
                    <div onClick={()=>setShowDeleteConfirm(e.id)} style={{color:"rgba(255,100,100,0.6)",fontSize:10,cursor:"pointer",marginTop:3,fontWeight:700}}>🗑 Delete</div>
                  </div>
                </div>
              ))}
              <button onClick={()=>{setErrors({});setShowAddExpense(true);}} style={{width:"100%",padding:13,marginTop:6,background:"linear-gradient(135deg,#FF6B6B,#C77DFF)",border:"none",borderRadius:16,color:"#fff",fontFamily:"Nunito",fontWeight:800,fontSize:14,cursor:"pointer",boxShadow:"0 4px 15px rgba(255,107,107,0.35)"}}>+ Add Expense</button>
            </div>
          )}

          {/* ── SIP ── */}
          {activeTab==="sip"&&(
            <div>
              {sips.length>0&&(
                <div style={{background:"linear-gradient(135deg,#00C9A7,#4CC9F0)",borderRadius:20,padding:16,marginBottom:14}}>
                  <div style={{color:"rgba(0,0,0,0.55)",fontSize:11,fontWeight:700}}>TOTAL PORTFOLIO VALUE</div>
                  <div style={{color:"#000",fontSize:26,fontWeight:900,margin:"3px 0"}}>₹{Math.round(sipCurrentValue).toLocaleString()}</div>
                  <div style={{color:"rgba(0,0,0,0.5)",fontSize:12}}>Invested: ₹{sipInvested.toLocaleString()} · Gain: <span style={{color:"#0a4030",fontWeight:800}}>+₹{Math.round(sipGain).toLocaleString()}</span></div>
                </div>
              )}
              {sips.length===0?(
                <div style={{textAlign:"center",padding:"30px 20px"}}>
                  <div style={{fontSize:46,marginBottom:8}}>🌱</div>
                  <div style={{color:"#fff",fontWeight:800,fontSize:15}}>No SIPs added yet</div>
                  <div style={{color:"rgba(255,255,255,0.4)",fontSize:12,marginTop:4}}>Start your investment journey!</div>
                </div>
              ):sips.map((sip,i)=>{
                const invested=sip.amount*sip.monthsInvested;
                const current=invested*(1+sip.expectedReturn/100);
                const gain=current-invested;
                const col=["#FF6B6B","#FFD93D","#6BCB77","#4D96FF","#C77DFF","#FF9A3C","#00C9A7","#F72585"][i%8];
                return (
                  <div key={sip.id} style={{background:"rgba(255,255,255,0.05)",borderRadius:18,padding:15,marginBottom:12,border:`1px solid ${col}30`}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                      <div style={{flex:1}}>
                        <div style={{color:"#fff",fontWeight:800,fontSize:13}}>{sip.fund}</div>
                        <div style={{color:"rgba(255,255,255,0.4)",fontSize:10,marginTop:2}}>₹{sip.amount.toLocaleString()}/mo · {sip.monthsInvested} months · from {sip.startDate}</div>
                      </div>
                      <div style={{display:"flex",gap:6,alignItems:"center"}}>
                        <div style={{background:`${col}25`,color:col,fontSize:11,fontWeight:800,borderRadius:10,padding:"3px 9px"}}>+{sip.expectedReturn}%</div>
                        <div onClick={()=>delSIP(sip.id)} style={{color:"rgba(255,100,100,0.6)",fontSize:14,cursor:"pointer"}}>🗑</div>
                      </div>
                    </div>
                    <div style={{display:"flex",gap:8,marginTop:12}}>
                      {[{label:"Invested",val:`₹${invested.toLocaleString()}`,c:"#FFD93D"},{label:"Current",val:`₹${Math.round(current).toLocaleString()}`,c:col},{label:"Gain",val:`+₹${Math.round(gain).toLocaleString()}`,c:"#6BCB77"}].map(s=>(
                        <div key={s.label} style={{flex:1,background:"rgba(255,255,255,0.04)",borderRadius:10,padding:"7px 4px",textAlign:"center"}}>
                          <div style={{color:s.c,fontWeight:800,fontSize:11}}>{s.val}</div>
                          <div style={{color:"rgba(255,255,255,0.35)",fontSize:9}}>{s.label}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{marginTop:10}}>
                      <div style={{height:5,background:"rgba(255,255,255,0.08)",borderRadius:3}}>
                        <div style={{height:"100%",borderRadius:3,background:`linear-gradient(90deg,${col},${col}99)`,width:`${Math.min(100,sip.expectedReturn*3)}%`}}/>
                      </div>
                    </div>
                  </div>
                );
              })}
              <button onClick={()=>{setErrors({});setShowAddSIP(true);}} style={{width:"100%",padding:13,marginTop:4,background:"linear-gradient(135deg,#00C9A7,#4CC9F0)",border:"none",borderRadius:16,color:"#000",fontFamily:"Nunito",fontWeight:800,fontSize:14,cursor:"pointer",boxShadow:"0 4px 15px rgba(0,201,167,0.35)"}}>+ Add SIP</button>
            </div>
          )}

          {/* ── ANALYTICS ── */}
          {activeTab==="analytics"&&(
            <div>
              {/* Budget Status Card */}
              {monthlyBudget>0&&(
                <div style={{background:`linear-gradient(135deg,${status.bg},rgba(255,255,255,0.03))`,border:`1.5px solid ${status.color}40`,borderRadius:20,padding:16,marginBottom:14}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                    <div style={{color:status.color,fontWeight:900,fontSize:14}}>{status.icon} {status.label}</div>
                    <div style={{color:status.color,fontWeight:900,fontSize:18}} className={balance<0?"pulse":""}>{Math.round(budgetUsedPct)}%</div>
                  </div>
                  {[
                    {label:"Monthly Budget",val:`₹${monthlyBudget.toLocaleString()}`,c:"#4D96FF"},
                    {label:"Total Spent",val:`₹${totalExpenses.toLocaleString()}`,c:"#FF6B6B"},
                    {label:"SIP Committed",val:`₹${totalSIPMonthly.toLocaleString()}`,c:"#00C9A7"},
                    {label:balance<0?"Deficit ⚠️":"Remaining",val:balance<0?`-₹${Math.abs(balance).toLocaleString()}`:`₹${balance.toLocaleString()}`,c:balance<0?"#FF2D55":"#FFD93D"},
                  ].map(r=>(
                    <div key={r.label} style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                      <span style={{color:"rgba(255,255,255,0.45)",fontSize:12}}>{r.label}</span>
                      <span style={{color:r.c,fontWeight:800,fontSize:12}} className={balance<0&&r.label.includes("Deficit")?"pulse":""}>{r.val}</span>
                    </div>
                  ))}
                </div>
              )}

              {expenses.length===0&&sips.length===0?(
                <div style={{textAlign:"center",padding:"30px 20px"}}>
                  <div style={{fontSize:48}}>📈</div>
                  <div style={{color:"rgba(255,255,255,0.4)",fontSize:13,marginTop:10}}>Add expenses and SIPs to see analytics!</div>
                </div>
              ):(
                <>
                  {monthlyChartData.length>0&&(
                    <div style={{background:"rgba(255,255,255,0.05)",borderRadius:20,padding:16,marginBottom:14,border:"1px solid rgba(255,255,255,0.08)"}}>
                      <div style={{color:"#fff",fontWeight:800,fontSize:14,marginBottom:12}}>📅 Monthly Expenses vs Budget</div>
                      <ResponsiveContainer width="100%" height={165}>
                        <BarChart data={monthlyChartData} barSize={18} barGap={3}>
                          <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" tick={{fill:"rgba(255,255,255,0.5)",fontSize:11}} axisLine={false} tickLine={false}/>
                          <YAxis hide/>
                          <Tooltip contentStyle={{background:"#1a1a2e",border:"none",borderRadius:10,color:"#fff"}} formatter={(v,name)=>[`₹${v.toLocaleString()}`,name]}/>
                          <Bar dataKey="expenses" name="Expenses" radius={[5,5,0,0]} shape={(props)=>{
                            const {x,y,width,height,value}=props;
                            const over = value > monthlyBudget;
                            return <rect x={x} y={y} width={width} height={height} fill={over?"#FF2D55":"#FF6B6B"} rx={5}/>;
                          }}/>
                          <Bar dataKey="sip" name="SIP" fill="#00C9A7" radius={[5,5,0,0]}/>
                          <Bar dataKey="budget" name="Budget" fill="rgba(255,255,255,0.08)" radius={[5,5,0,0]}/>
                        </BarChart>
                      </ResponsiveContainer>
                      <div style={{display:"flex",gap:12,justifyContent:"center",marginTop:8}}>
                        {[["#FF6B6B","Expenses"],["#00C9A7","SIP"],["rgba(255,255,255,0.3)","Budget"],["#FF2D55","Over Budget"]].map(([c,l])=>(
                          <div key={l} style={{display:"flex",alignItems:"center",gap:4}}>
                            <div style={{width:10,height:10,borderRadius:3,background:c}}/>
                            <span style={{color:"rgba(255,255,255,0.5)",fontSize:10}}>{l}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {catData.length>0&&(
                    <>
                      <div style={{color:"#fff",fontWeight:800,fontSize:14,marginBottom:10}}>🏷️ Category Breakdown</div>
                      {catData.sort((a,b)=>b.value-a.value).map(d=>(
                        <div key={d.name} style={{display:"flex",alignItems:"center",gap:10,background:"rgba(255,255,255,0.04)",borderRadius:12,padding:"9px 12px",marginBottom:6}}>
                          <span style={{fontSize:14}}>{CAT_ICONS[d.name]}</span>
                          <div style={{color:"#fff",fontWeight:700,fontSize:12,minWidth:80}}>{d.name}</div>
                          <div style={{flex:1}}>
                            <div style={{height:6,background:"rgba(255,255,255,0.08)",borderRadius:3}}>
                              <div style={{height:"100%",borderRadius:3,background:CAT_COLORS[d.name],width:`${totalExpenses?Math.round((d.value/totalExpenses)*100):0}%`,transition:"width 0.5s"}}/>
                            </div>
                          </div>
                          <div style={{color:CAT_COLORS[d.name],fontWeight:800,fontSize:11,minWidth:65,textAlign:"right"}}>₹{d.value.toLocaleString()}</div>
                        </div>
                      ))}
                    </>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* ── ADD EXPENSE MODAL ── */}
        {showAddExpense&&(
          <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.88)",backdropFilter:"blur(12px)",display:"flex",flexDirection:"column",justifyContent:"flex-end",borderRadius:32}}>
            <div style={{background:"linear-gradient(180deg,#1e1b4b,#12122e)",borderRadius:"24px 24px 32px 32px",padding:22,border:"1px solid rgba(255,255,255,0.1)",maxHeight:"82vh",overflowY:"auto"}}>
              <div style={{color:"#fff",fontWeight:900,fontSize:17,marginBottom:18}}>➕ Add New Expense</div>
              {/* Show balance warning in modal */}
              {balance<=5000&&balance>=0&&<div style={{background:"#FF9A3C20",border:"1px solid #FF9A3C40",borderRadius:12,padding:"8px 12px",marginBottom:14,color:"#FF9A3C",fontSize:12,fontWeight:700}}>⚠️ Only ₹{balance.toLocaleString()} left in budget!</div>}
              {balance<0&&<div style={{background:"#FF2D5520",border:"1px solid #FF2D5540",borderRadius:12,padding:"8px 12px",marginBottom:14,color:"#FF2D55",fontSize:12,fontWeight:700}}>🚨 You're already -₹{Math.abs(balance).toLocaleString()} over budget!</div>}

              {[{label:"EXPENSE NAME *",key:"name",type:"text",ph:"e.g. Grocery Shopping",err:"ename"},{label:"AMOUNT (₹) *",key:"amount",type:"number",ph:"e.g. 1500",err:"eamount"},{label:"DATE *",key:"date",type:"date",ph:"",err:"edate"},{label:"NOTE (optional)",key:"note",type:"text",ph:"Any note...",err:""}].map(f=>(
                <div key={f.key} style={{marginBottom:13}}>
                  <label style={lbl}>{f.label}</label>
                  <input type={f.type} placeholder={f.ph} value={newExpense[f.key]}
                    onChange={e=>{setNewExpense(p=>({...p,[f.key]:e.target.value}));if(f.err)setErrors(p=>({...p,[f.err]:""}));}}
                    style={inp(errors[f.err]?"#FF6B6B":null)}/>
                  {f.err&&errors[f.err]&&<div style={{color:"#FF6B6B",fontSize:11,marginTop:3}}>⚠ {errors[f.err]}</div>}
                </div>
              ))}
              <div style={{marginBottom:20}}>
                <label style={lbl}>CATEGORY</label>
                <select value={newExpense.category} onChange={e=>setNewExpense(p=>({...p,category:e.target.value}))} style={inp()}>
                  {CATEGORIES.map(c=><option key={c} value={c} style={{background:"#1a1a3e"}}>{CAT_ICONS[c]} {c}</option>)}
                </select>
              </div>
              <div style={{display:"flex",gap:10}}>
                <button onClick={()=>{setShowAddExpense(false);setErrors({});}} style={{flex:1,padding:12,background:"rgba(255,255,255,0.08)",border:"none",borderRadius:14,color:"#fff",fontFamily:"Nunito",fontWeight:700,cursor:"pointer"}}>Cancel</button>
                <button onClick={addExpense} style={{flex:2,padding:12,background:"linear-gradient(135deg,#FF6B6B,#C77DFF)",border:"none",borderRadius:14,color:"#fff",fontFamily:"Nunito",fontWeight:800,cursor:"pointer"}}>Save Expense ✓</button>
              </div>
            </div>
          </div>
        )}

        {/* ── ADD SIP MODAL ── */}
        {showAddSIP&&(
          <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.88)",backdropFilter:"blur(12px)",display:"flex",flexDirection:"column",justifyContent:"flex-end",borderRadius:32}}>
            <div style={{background:"linear-gradient(180deg,#1e1b4b,#12122e)",borderRadius:"24px 24px 32px 32px",padding:22,border:"1px solid rgba(255,255,255,0.1)",maxHeight:"82vh",overflowY:"auto"}}>
              <div style={{color:"#00C9A7",fontWeight:900,fontSize:17,marginBottom:18}}>🌱 Add New SIP</div>
              <div style={{marginBottom:13}}>
                <label style={lbl}>SELECT MUTUAL FUND</label>
                <select value={newSIP.fund} onChange={e=>setNewSIP(p=>({...p,fund:e.target.value}))} style={inp()}>
                  {SIP_FUNDS.map(f=><option key={f} value={f} style={{background:"#1a1a3e"}}>{f}</option>)}
                </select>
              </div>
              {[{label:"MONTHLY SIP AMOUNT (₹) *",key:"amount",type:"number",ph:"e.g. 5000",err:"samount"},{label:"MONTHS INVESTED SO FAR *",key:"monthsInvested",type:"number",ph:"e.g. 12",err:"smonths"},{label:"EXPECTED RETURN % (total) *",key:"expectedReturn",type:"number",ph:"e.g. 15.5",err:"sreturn"}].map(f=>(
                <div key={f.key} style={{marginBottom:13}}>
                  <label style={lbl}>{f.label}</label>
                  <input type={f.type} placeholder={f.ph} value={newSIP[f.key]}
                    onChange={e=>{setNewSIP(p=>({...p,[f.key]:e.target.value}));setErrors(p=>({...p,[f.err]:""}));}}
                    style={inp(errors[f.err]?"#FF6B6B":null)}/>
                  {errors[f.err]&&<div style={{color:"#FF6B6B",fontSize:11,marginTop:3}}>⚠ {errors[f.err]}</div>}
                </div>
              ))}
              <div style={{marginBottom:20}}>
                <label style={lbl}>SIP START DATE</label>
                <input type="date" value={newSIP.startDate} onChange={e=>setNewSIP(p=>({...p,startDate:e.target.value}))} style={inp()}/>
              </div>
              <div style={{display:"flex",gap:10}}>
                <button onClick={()=>{setShowAddSIP(false);setErrors({});}} style={{flex:1,padding:12,background:"rgba(255,255,255,0.08)",border:"none",borderRadius:14,color:"#fff",fontFamily:"Nunito",fontWeight:700,cursor:"pointer"}}>Cancel</button>
                <button onClick={addSIP} style={{flex:2,padding:12,background:"linear-gradient(135deg,#00C9A7,#4CC9F0)",border:"none",borderRadius:14,color:"#000",fontFamily:"Nunito",fontWeight:800,cursor:"pointer"}}>Start SIP ✓</button>
              </div>
            </div>
          </div>
        )}

        {/* ── DELETE CONFIRM ── */}
        {showDeleteConfirm&&(
          <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.88)",backdropFilter:"blur(12px)",display:"flex",alignItems:"center",justifyContent:"center",borderRadius:32}}>
            <div style={{background:"#1e1b4b",borderRadius:24,padding:28,margin:24,textAlign:"center",border:"1px solid rgba(255,255,255,0.1)"}}>
              <div style={{fontSize:38,marginBottom:10}}>🗑️</div>
              <div style={{color:"#fff",fontWeight:800,fontSize:16}}>Delete this expense?</div>
              <div style={{color:"rgba(255,255,255,0.4)",fontSize:12,marginTop:6,marginBottom:22}}>This cannot be undone.</div>
              <div style={{display:"flex",gap:10}}>
                <button onClick={()=>setShowDeleteConfirm(null)} style={{flex:1,padding:11,background:"rgba(255,255,255,0.08)",border:"none",borderRadius:12,color:"#fff",fontFamily:"Nunito",fontWeight:700,cursor:"pointer"}}>Keep It</button>
                <button onClick={()=>delExp(showDeleteConfirm)} style={{flex:1,padding:11,background:"linear-gradient(135deg,#FF6B6B,#F72585)",border:"none",borderRadius:12,color:"#fff",fontFamily:"Nunito",fontWeight:800,cursor:"pointer"}}>Delete</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
