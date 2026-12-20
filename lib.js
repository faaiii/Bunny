export const LANGS={"English":"en-US","বাংলা":"bn-BD","हिन्दी":"hi-IN","اردو":"ur-PK","العربية":"ar-SA","Español":"es-ES","Français":"fr-FR","Deutsch":"de-DE","Português":"pt-BR","Русский":"ru-RU","Türkçe":"tr-TR","日本語":"ja-JP","한국어":"ko-KR","中文":"zh-CN","Bahasa Indonesia":"id-ID","Italiano":"it-IT"};
export const ls={get:(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const MODEL="gemini-2.5-flash";
// Sends text, audio or image parts to Gemini: auto-detects the language and translates.
export async function gem(key,parts,target){
  const prompt=`Detect the language of the input (text, speech or text inside an image) and translate it into ${target}. Reply ONLY with JSON: {"lang":"<detected language name>","original":"<the text as heard or read>","translation":"<translation in ${target}>"}. If nothing is found use empty strings.`;
  let r;
  try{r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(key)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt},...parts]}],generationConfig:{responseMimeType:"application/json"}})})}
  catch{throw new Error("Internet connection নেই")}
  if(!r.ok)throw new Error(r.status===400||r.status===403?"API key ঠিক নেই":"Translate করা যায়নি ("+r.status+")");
  const j=await r.json();
  try{return JSON.parse(j.candidates[0].content.parts[0].text)}catch{throw new Error("উত্তর বোঝা যায়নি, আবার চেষ্টা করুন")}
}
export const textPart=t=>({text:"Input: "+t});
export const b64=blob=>new Promise(res=>{const f=new FileReader();f.onload=()=>res(f.result.split(",")[1]);f.readAsDataURL(blob)});
export const mediaPart=async blob=>({inline_data:{mime_type:(blob.type||"audio/webm").split(";")[0],data:await b64(blob)}});
export function speak(text,code,rate=1){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=code;u.rate=rate;speechSynthesis.speak(u)}catch{}}
export async function rec(){
  const s=await navigator.mediaDevices.getUserMedia({audio:true}),m=new MediaRecorder(s),ch=[];
  m.ondataavailable=e=>ch.push(e.data);
  const done=new Promise(r=>{m.onstop=()=>{s.getTracks().forEach(t=>t.stop());r(new Blob(ch,{type:m.mimeType||"audio/webm"}))}});
  m.start();return{stop:()=>m.state!=="inactive"&&m.stop(),done};
}
