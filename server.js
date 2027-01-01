import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app=express();
const __dirname=path.dirname(fileURLToPath(import.meta.url));
app.disable("x-powered-by");
app.use(express.json({limit:"32kb"}));
const hits=new Map();
app.get("/api/health",(req,res)=>res.json({ok:true,aiConfigured:Boolean(process.env.AI_API_KEY&&process.env.AI_MODEL)}));
app.post("/api/generate",async(req,res)=>{
 const ip=req.headers["x-forwarded-for"]?.split(",")[0]?.trim()||req.socket.remoteAddress||"unknown";
 const now=Date.now(),recent=(hits.get(ip)||[]).filter(t=>now-t<60_000);
 if(recent.length>=8)return res.status(429).json({error:"Too many requests. Please wait a minute and try again."});
 recent.push(now);hits.set(ip,recent);
 const idea=typeof req.body?.idea==="string"?req.body.idea.trim().slice(0,1200):"";
 if(!idea)return res.status(400).json({error:"Please provide a story idea."});
 const key=process.env.AI_API_KEY,model=process.env.AI_MODEL,base=(process.env.AI_BASE_URL||"https://api.openai.com/v1").replace(/\/$/,"");
 if(!key||!model)return res.status(503).json({error:"AI is connected in the app, but the model is not configured on the server yet. A parent or project administrator needs to configure AI_API_KEY and AI_MODEL in the hosting settings."});
 const system=`You are Town AI, a screenwriter and animation planner for short, family-friendly Roblox R6-style town episodes. Return ONLY valid JSON, no markdown, with this schema: {"title":string,"town":string,"characters":[{"name":string,"role":string,"color":"#RRGGBB","hair":"#RRGGBB"}],"scenes":[{"title":string,"place":string,"narration":string,"dialogue":string,"action":string,"duration":number,"beats":[{"at":number,"label":string,"kind":"establish|move|notice|talk|react|hold","shot":"wide|tracking|over|close|reaction","caption":string,"actor":string}]}]}. Create 4-6 connected scenes, 2-4 recurring characters, durations 6-14 seconds. Give every scene 4-7 timed beats with exact actions assigned to a named character or All. Use natural, shootable R6 animation directions: walk to mark, stop, turn to face, look at object, point, wave, shrug, nod, react, sit, stand, hand gesture. Use camera shots deliberately and dialogue captions at appropriate times. Keep all beat times between 0 and scene duration, in ascending order. Make dialogue concise and age-appropriate. Avoid violence, gore, sexual content, or dangerous challenges.`;
 try{
  const upstream=await fetch(base+"/chat/completions",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model,temperature:0.8,response_format:{type:"json_object"},messages:[{role:"system",content:system},{role:"user",content:"Create an animated episode based on this idea: "+idea}]})});
  const payload=await upstream.json().catch(()=>({}));
  if(!upstream.ok){const message=payload?.error?.message||"The AI provider returned an error.";return res.status(502).json({error:message.slice(0,260)});}
  const content=payload?.choices?.[0]?.message?.content;
  if(!content)throw new Error("The AI provider returned an empty response.");
  const story=JSON.parse(content);
  if(!Array.isArray(story.scenes)||!story.scenes.length)throw new Error("The AI response did not contain scenes.");
  res.json({story});
 }catch(error){res.status(502).json({error:error.message||"AI generation failed. Please try again."});}
});
app.use(express.static(path.join(__dirname,"dist")));
app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"dist","index.html")));
const port=process.env.PORT||10000;
app.listen(port,"0.0.0.0",()=>console.log("Town AI listening on "+port));
