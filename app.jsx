import React,{useState,useRef,useEffect} from "react";
import {createRoot} from "react-dom/client";
import gsap from "gsap";
import {useGSAP} from "@gsap/react";
import {Glass,Button,TabBar,SegmentedControl,Switch,Slider,SearchField,Input,Sheet,Select,Menu} from "glisse";
import {LANGS,ls,gem,textPart,mediaPart,speak,rec} from "./lib.js";
gsap.registerPlugin(useGSAP);

const P={mic:"M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
cam:"M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
globe:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
talk:"M4 5h11v8H9l-3 3v-3H4zM18 9h2v8h-2v3l-3-3H9v-2",
clock:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
gear:"M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
swap:"M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7",spk:"M4 9v6h4l5 4V5L8 9zM17 8a5 5 0 0 1 0 8",
cpy:"M8 8h12v12H8zM16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2",
star:"m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
x:"M6 6l12 12M18 6 6 18",img:"M3 5h18v14H3zM4 18l5-5 4 4 3-3 4 4",send:"M4 12l16-8-6 16-3-7z",dn:"m6 9 6 6 6-6"};
const I=({n,s=22})=><svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]}/></svg>;
const rm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const LI=Object.keys(LANGS).map(v=>({value:v,label:v}));

function Splash({go}){
  const r=useRef();
  useGSAP(()=>{
    const m=rm()?.3:1,tl=gsap.timeline({defaults:{ease:"power3.out"}});
    tl.from(".orb",{scale:.2,opacity:0,duration:1*m,ease:"elastic.out(1,.6)"}).from(".ring",{scale:.4,opacity:0,stagger:.15,duration:.8*m},"<.2")
      .from(".hero h1,.hero .tag",{y:24,opacity:0,stagger:.12,duration:.6*m},"-=.5").from(".fc",{y:30,opacity:0,stagger:.1,duration:.5*m},"-=.3").from(".cta",{y:20,opacity:0,duration:.5*m},"-=.2");
    if(!rm()){gsap.to(".orb",{y:-10,repeat:-1,yoyo:true,duration:2.2,ease:"sine.inOut"});gsap.to(".ring",{scale:1.25,opacity:0,repeat:-1,duration:2.4,stagger:.8,ease:"power1.out"})}
  },{scope:r});
  return <div ref={r} className="scr hero"><div className="orbw"><i className="ring"/><i className="ring"/><div className="orb">ভা</div></div>
    <h1>Bhasha AI</h1><p className="tag">যেকোনো ভাষা, এক ছোঁয়ায় অনুবাদ</p>
    <div className="fcs">{[["mic","Voice"],["cam","Camera"],["globe","১০০+ ভাষা"]].map(([i,t])=><Glass key={t} className="fc"><I n={i}/><span>{t}</span></Glass>)}</div>
    <Button className="cta" variant="filled" size="lg" onClick={go}>শুরু করুন</Button><small>Mic ও Camera শুধু অনুবাদের জন্য ব্যবহার হবে</small></div>;
}

// Shared translate runner: sends parts to Gemini, saves to history, speaks if auto-speak is on.
function useTr(c){
  const [busy,setBusy]=useState(false);
  return [busy,async(parts,target=c.lang)=>{
    if(!c.key){c.toast("আগে Settings এ Gemini API key দিন");return null}
    setBusy(true);
    try{const j=await gem(c.key,parts,target);
      if(!j.translation){c.toast("কিছু পাওয়া যায়নি");return null}
      c.addH({d:`${j.lang} → ${target}`,s:j.original,t:j.translation,code:LANGS[target]});
      if(c.as)speak(j.translation,LANGS[target],c.rate);return j}
    catch(e){c.toast(e.message);return null}finally{setBusy(false)}}];
}

function Home({c}){
  const [src,setSrc]=useState(""),[out,setOut]=useState(""),[det,setDet]=useState(""),[live,setLive]=useState(false),[n,setN]=useState(0),R=useRef(),r=useRef();
  const [busy,tr]=useTr(c);
  const show=j=>{if(!j)return;setSrc(j.original);setOut(j.translation);setDet(j.lang);setN(x=>x+1)};
  const go=async()=>src.trim()&&show(await tr([textPart(src)]));
  const mic=async()=>{
    if(live){setLive(false);const x=R.current;x.stop();show(await tr([await mediaPart(await x.done)]));return}
    try{R.current=await rec();setLive(true)}catch{c.toast("Mic permission দিন")}
  };
  useGSAP(()=>{
    if(rm())return;
    gsap.fromTo(".wv i",{scaleY:.2},{scaleY:()=>gsap.utils.random(.4,1),repeat:-1,yoyo:true,duration:.3,stagger:{each:.04,from:"center"},ease:"sine.inOut",paused:!live});
    gsap.to(".micb",{scale:live?1.1:1,duration:.4,ease:"back.out(2)"});
  },{scope:r,dependencies:[live]});
  useGSAP(()=>{if(n)gsap.fromTo(".out",{y:16,opacity:0,filter:"blur(8px)"},{y:0,opacity:1,filter:"blur(0px)",duration:.7,ease:"power3.out"})},{scope:r,dependencies:[n]});
  return <div ref={r} className="scr">
    <div className="row bar"><h2>অনুবাদ</h2><Menu aria-label="More" items={[{label:"Clear text",onSelect:()=>{setSrc("");setOut("");setDet("")}}]}/></div>
    <div className="row pair"><Glass className="grow pl">{det||"Auto-detect"}</Glass><Button icon={<I n="swap"/>} aria-label="Swap" onClick={()=>{if(det&&LANGS[det]){setSrc(out);c.setLang(det);setOut("")}}}/><Button className="grow" onClick={c.openSheet}>{c.lang} <I n="dn" s={16}/></Button></div>
    <Input aria-label="Text to translate" placeholder="লিখুন বা paste করুন…" value={src} onValueChange={setSrc} clearable onKeyDown={e=>e.key==="Enter"&&go()} trailing={<Button size="sm" variant="filled" loading={busy&&!live} onClick={go}>Go</Button>}/>
    <div style={{height:14}}/>
    <Glass className="card"><span className="chip">{live?"শুনছি…":busy?"অনুবাদ হচ্ছে…":det||"Original"}</span><p className="sub">{src||"মাইক চাপুন বা লিখুন"}</p>
      <div className="wv" style={{opacity:live?1:0}}>{Array.from({length:19},(_,i)=><i key={i}/>)}</div></Glass>
    <Glass className="card"><span className="chip">{c.lang}</span><p className="out">{out||"—"}</p>
      <div className="row"><Button icon={<I n="spk"/>} aria-label="Speak" onClick={()=>out&&speak(out,LANGS[c.lang],c.rate)}/><Button icon={<I n="cpy"/>} aria-label="Copy" onClick={()=>{out&&navigator.clipboard?.writeText(out);c.toast("Copy হয়েছে")}}/></div></Glass>
    <div className="dock"><Button size="lg" icon={<I n="cam"/>} aria-label="Camera" className="sq" onClick={()=>c.go("camera")}/><Button className="micb" variant="filled" icon={<I n="mic" s={34}/>} aria-label={live?"Stop":"Voice translate"} onClick={mic}/><Button size="lg" icon={<I n="talk"/>} aria-label="Conversation" className="sq" onClick={()=>c.go("talk")}/></div></div>;
}

function Camera({c}){
  const v=useRef(),r=useRef(),[res,setRes]=useState(null),[busy,tr]=useTr(c),[err,setErr]=useState("");
  useEffect(()=>{let s;navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}}).then(x=>{s=x;if(v.current)v.current.srcObject=x}).catch(()=>setErr("Camera permission দিন"));return()=>s&&s.getTracks().forEach(t=>t.stop())},[]);
  const snap=async()=>{
    const el=v.current;if(!el?.videoWidth)return;
    const cv=document.createElement("canvas"),k=Math.min(1,1280/el.videoWidth);cv.width=el.videoWidth*k;cv.height=el.videoHeight*k;cv.getContext("2d").drawImage(el,0,0,cv.width,cv.height);
    const blob=await new Promise(res=>cv.toBlob(res,"image/jpeg",.85));
    const j=await tr([await mediaPart(blob)]);if(j)setRes(j);
  };
  useGSAP(()=>{if(!rm()&&busy)gsap.fromTo(".scan",{y:0},{y:420,repeat:-1,yoyo:true,duration:1.6,ease:"sine.inOut"})},{scope:r,dependencies:[busy]});
  useGSAP(()=>{if(res)gsap.from(".cres",{y:50,opacity:0,duration:.5,ease:"power3.out"})},{scope:r,dependencies:[res]});
  return <div ref={r} className="scr cam"><video ref={v} className="view" autoPlay playsInline muted/>{busy&&<i className="scan"/>}
    <div className="row bar"><Button icon={<I n="x"/>} aria-label="Close" onClick={()=>c.go("home")}/><Glass className="pill">→ {c.lang}</Glass><Button icon={<I n="globe"/>} aria-label="Language" onClick={c.openSheet}/></div>
    {err&&<Glass className="cres">{err}</Glass>}
    {res&&<Glass className="cres"><span className="chip">{res.lang}</span><p className="cs">{res.original}</p><p className="ct">{res.translation}</p><div className="row"><Button size="sm" icon={<I n="spk"/>} aria-label="Speak" onClick={()=>speak(res.translation,LANGS[c.lang],c.rate)}/><Button size="sm" icon={<I n="x"/>} aria-label="Dismiss" onClick={()=>setRes(null)}/></div></Glass>}
    <div className="cbot"><div className="row" style={{justifyContent:"center"}}><button className="shut" aria-label="Capture and translate" onClick={e=>{gsap.fromTo(e.currentTarget.firstChild,{scale:.7},{scale:1,duration:.5,ease:"elastic.out(1,.5)"});snap()}}><i/></button></div></div></div>;
}

function Convo({c}){
  const [ol,setOl]=useState(ls.get("ol","English")),[msgs,setMsgs]=useState([]),[who,setWho]=useState(null),R=useRef(),r=useRef(),[busy,tr]=useTr({...c,as:false});
  const press=async side=>{
    if(who===side){setWho(null);const x=R.current;x.stop();const target=side==="top"?c.lang:ol;
      const j=await tr([await mediaPart(await x.done)],target);if(j){setMsgs(m=>[...m,{side,o:j.original,t:j.translation}]);speak(j.translation,LANGS[target],c.rate)}return}
    if(who)return;try{R.current=await rec();setWho(side)}catch{c.toast("Mic permission দিন")}
  };
  useGSAP(()=>{gsap.from(".half",{y:40,opacity:0,stagger:.15,duration:.6,ease:"power3.out"})},{scope:r});
  useGSAP(()=>{gsap.from(".bub:last-of-type",{y:14,scale:.9,opacity:0,duration:.45,ease:"back.out(1.8)"})},{scope:r,dependencies:[msgs.length]});
  const Pn=({side,name,flip})=><Glass className="half" style={flip?{transform:"rotate(180deg)"}:null}>
    <div className="row"><small className="grow">{name}</small>{side==="top"&&<Select size="sm" aria-label="Other language" value={ol} items={LI} onValueChange={v=>{setOl(v);ls.set("ol",v)}}/>}</div>
    <div className="msgs">{msgs.map((m,i)=><div key={i} className={"bub"+(m.side===side?" me":"")}>{m.side===side?m.o:m.t}</div>)}</div>
    <Button className="mc" variant="filled" size="lg" loading={busy&&who===null&&false} icon={<I n="mic"/>} aria-label={who===side?"Stop":"Speak"} onClick={()=>press(side)} style={{alignSelf:"center",opacity:who&&who!==side?.4:1}}/></Glass>;
  return <div ref={r} className="scr convo"><Pn side="top" name={ol} flip/><Pn side="bot" name={c.lang}/></div>;
}

function History({c}){
  const [q,setQ]=useState(""),[f,setF]=useState("all"),r=useRef();
  const rows=c.hist.filter(h=>(f==="all"||h.f)&&(h.s+h.t).toLowerCase().includes(q.toLowerCase()));
  useGSAP(()=>{gsap.from(".hi",{x:-24,opacity:0,stagger:.06,duration:.5,ease:"power3.out"})},{scope:r,dependencies:[f,q]});
  return <div ref={r} className="scr"><div className="row bar"><h2>History</h2></div>
    <SearchField aria-label="Search history" value={q} onValueChange={setQ}/><div style={{height:12}}/>
    <SegmentedControl aria-label="Filter" value={f} onValueChange={setF} items={[{value:"all",label:"সব"},{value:"fav",label:"Favorites"}]}/><div style={{height:14}}/>
    {rows.length?rows.map(h=><Glass key={h.id} className="hi"><small>{h.d}</small><b>{h.s}</b><span className="sub">{h.t}</span>
      <div className="row" style={{marginTop:8}}><Button size="sm" icon={<I n="spk"/>} aria-label="Speak" onClick={()=>speak(h.t,h.code,c.rate)}/><Button size="sm" icon={<I n="star"/>} aria-label="Favorite" tint={h.f?"#f5a524":undefined} onClick={()=>c.favH(h.id)}/></div></Glass>)
      :<p className="sub" style={{textAlign:"center"}}>এখনও কিছু নেই</p>}</div>;
}

function Settings({c}){
  const r=useRef();
  useGSAP(()=>{gsap.from(".g",{y:30,opacity:0,stagger:.09,duration:.55,ease:"power3.out"})},{scope:r});
  return <div ref={r} className="scr"><div className="row bar"><h2>Settings</h2></div>
    <Glass className="g list"><div className="li col"><span>Gemini API key</span><Input aria-label="Gemini API key" type="password" placeholder="AIza…" value={c.key} onValueChange={c.setKey}/><small className="sub">aistudio.google.com থেকে free key নিন। Key শুধু আপনার phone এ থাকে।</small></div></Glass>
    <Glass className="g list"><div className="li">Target language<Select aria-label="Target language" value={c.lang} onValueChange={c.setLang} items={LI}/></div>
      <div className="li">Auto-speak<Switch aria-label="Auto-speak" checked={c.as} onCheckedChange={c.setAS}/></div>
      <div className="li">Speech speed<Slider aria-label="Speech speed" min={50} max={150} value={Math.round(c.rate*100)} onValueChange={v=>c.setRate(v/100)} style={{width:130}}/></div></Glass>
    <div className="g"><SegmentedControl aria-label="Appearance" defaultValue="auto" onValueChange={v=>{const d=document.documentElement;v==="auto"?d.removeAttribute("data-theme"):d.dataset.theme=v}} items={[{value:"auto",label:"Auto"},{value:"light",label:"Light"},{value:"dark",label:"Dark"}]}/></div>
    <div className="g" style={{marginTop:14}}><Button destructive onClick={()=>{c.clearH();c.toast("History মুছে গেছে")}}>History মুছুন</Button></div></div>;
}

function App(){
  const [tab,setTab]=useState("splash"),[open,setOpen]=useState(false),[msg,setMsg]=useState(""),root=useRef();
  const [lang,setL]=useState(ls.get("lang","বাংলা")),[key,setK]=useState(ls.get("key","")),[as,setA]=useState(ls.get("as",true)),[rate,setR]=useState(ls.get("rate",1)),[hist,setH]=useState(ls.get("hist",[]));
  const sv=(f,k)=>v=>{f(v);ls.set(k,v)};
  const upd=h=>{setH(h);ls.set("hist",h)};
  const c={lang,setLang:sv(setL,"lang"),key,setKey:sv(setK,"key"),as,setAS:sv(setA,"as"),rate,setRate:sv(setR,"rate"),hist,go:setTab,openSheet:()=>setOpen(true),toast:setMsg,
    addH:h=>upd([{...h,id:Date.now(),f:0},...hist].slice(0,100)),favH:id=>upd(hist.map(h=>h.id===id?{...h,f:h.f?0:1}:h)),clearH:()=>upd([])};
  useEffect(()=>{if(!msg)return;const t=setTimeout(()=>setMsg(""),2600);return()=>clearTimeout(t)},[msg]);
  useGSAP(()=>{if(msg)gsap.fromTo(".toast",{y:-30,opacity:0},{y:0,opacity:1,duration:.4,ease:"back.out(2)"})},{scope:root,dependencies:[msg]});
  useGSAP(()=>{if(tab!=="splash")gsap.from(".tabs",{y:90,opacity:0,duration:.6,ease:"back.out(1.6)"})},{scope:root,dependencies:[tab==="splash"]});
  useGSAP(()=>{if(tab!=="splash")gsap.from(".scr:not(.cam):not(.convo)",{opacity:0,y:14,duration:.35,ease:"power2.out"})},{scope:root,dependencies:[tab]});
  const S={home:<Home c={c}/>,camera:<Camera c={c}/>,talk:<Convo c={c}/>,history:<History c={c}/>,settings:<Settings c={c}/>};
  return <div ref={root} className="app"><div className="bg" data-glisse-backdrop=""/>
    {tab==="splash"?<Splash go={()=>setTab(key?"home":"settings")}/>:S[tab]}
    {msg&&<Glass className="toast">{msg}</Glass>}
    {tab!=="splash"&&tab!=="camera"&&<TabBar className="tabs" aria-label="Main" value={tab} onValueChange={setTab} items={[{value:"home",label:"Home",icon:<I n="globe"/>},{value:"camera",label:"Camera",icon:<I n="cam"/>},{value:"talk",label:"Talk",icon:<I n="talk"/>},{value:"history",label:"History",icon:<I n="clock"/>},{value:"settings",label:"Settings",icon:<I n="gear"/>}]}/>}
    <Sheet open={open} onOpenChange={setOpen} title="ভাষা বাছুন" closeButton snapPoints={[.6]}><div className="ll">{Object.keys(LANGS).map(l=><button key={l} className={"lr"+(l===lang?" on":"")} onClick={()=>{c.setLang(l);setOpen(false)}}>{l}{l===lang&&<span>✓</span>}</button>)}</div></Sheet></div>;
}
createRoot(document.getElementById("root")).render(<App/>);
