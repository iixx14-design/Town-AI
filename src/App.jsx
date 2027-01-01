import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const starter = [
 {title:"A normal morning",place:"Town Square",narration:"At first, everything in Bellwood seemed completely normal.",dialogue:"Mia: Something feels different today.",action:"Mia looks around the quiet town square.",duration:7},
 {title:"The new rule",place:"Corner Shop",narration:"Then every phone in town displayed the same mysterious rule.",dialogue:"Noah: It says nobody can say the word blue.",action:"Noah reads the strange message while Mia reacts.",duration:7},
 {title:"A little mistake",place:"Main Street",narration:"It sounded easy enough. Until someone forgot.",dialogue:"Mia: Look at that—oh no.",action:"The friends freeze as the town lights flicker.",duration:8},
 {title:"The mayor knows",place:"Town Hall",narration:"But the mayor seemed strangely unsurprised. He had been expecting this day.",dialogue:"Mayor Reed: There is something I haven't told you.",action:"Mayor Reed steps forward with a serious expression.",duration:9}
];
function makeStory(idea) {
 const subject=(idea.trim()||"Nobody in town is allowed to sleep after midnight");
 return {title:subject.length>54?subject.slice(0,51)+"…":subject,town:"Bellwood",characters:[{name:"Mia",role:"Curious newcomer",color:"#f29b55",hair:"#563a2c"},{name:"Noah",role:"Mia's best friend",color:"#5b9de6",hair:"#302d35"},{name:"Mayor Reed",role:"Town mayor",color:"#9b79d0",hair:"#b9b9c3"}],scenes:[
 {title:"The town seems normal",place:"Town Square",narration:`In the town of Bellwood, everything seemed ordinary. Until people discovered one very unusual rule: ${subject.toLowerCase()}.`,dialogue:"Mia: Have you heard what's happening?",action:"Mia and Noah meet in the town square.",duration:8},
 {title:"The rule spreads",place:"Corner Shop",narration:"By lunchtime, the whole town was talking about the new rule. Nobody knew who had made it.",dialogue:"Noah: This is going to cause trouble.",action:"The friends discuss the rule outside the corner shop.",duration:8},
 {title:"The mayor knows something",place:"Town Hall",narration:"But the mayor seemed strangely unsurprised. In fact, he had been expecting this day.",dialogue:"Mayor Reed: There is something I haven't told you.",action:"Mayor Reed steps forward with a serious expression.",duration:9},
 {title:"A strange discovery",place:"Town Square",narration:"Just when everyone thought they understood the rule, a new message appeared.",dialogue:"Mia: Wait... there's another rule?",action:"The characters look up as the town sign changes.",duration:8}
 ]};
}

function planSceneBeats(scene,duration){
 const action=(scene?.action||"").trim(),dialogue=(scene?.dialogue||"").trim(),lower=action.toLowerCase(),beats=[];
 const add=(at,label,kind,shot,caption="",actor="All")=>beats.push({at:Math.min(duration-.25,Math.max(0,at)),label,kind,shot,caption,actor});
 add(.15,"Establish the location","establish","wide",scene?.place||"Bellwood");
 if(/walk|run|leave|step|approach|move|meet|enter|arrive/.test(lower))add(duration*.22,"Move into position","move","tracking","","Mia");
 if(/look|notice|read|discover|find|see/.test(lower))add(duration*.43,"Notice the important detail","notice","close");
 if(/talk|discuss|read|speak|say|conversation|message/.test(lower)||dialogue){const speaker=dialogue.match(/^([^:]+):/)?.[1]?.trim()||"All";add(duration*.58,"Deliver dialogue","talk","over",dialogue,speaker);}
 if(/freeze|surprise|react|shock|flicker|look up|gasp/.test(lower))add(duration*.76,"React to the moment","react","reaction");
 add(duration*.9,"Hold for the ending","hold","wide");
 return beats.sort((x,y)=>x.at-y.at);
}
function TownPreview({scene,characters,recRef}) {
 const host=useRef(null),[playing,setPlaying]=useState(false),[time,setTime]=useState(0);
 const duration=Math.max(4,Number(scene?.duration)||8),beats=Array.isArray(scene?.beats)&&scene.beats.length?scene.beats:planSceneBeats(scene,duration);
 const [activeBeat,setActiveBeat]=useState(0),[subtitle,setSubtitle]=useState("");
 const [shotName,setShotName]=useState("WIDE SHOT");
 useEffect(()=>{setTime(0);setPlaying(false);},[scene]);
 useEffect(()=>{
  const el=host.current;if(!el)return;
  const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(el.clientWidth,el.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;el.appendChild(renderer.domElement);
  const world=new THREE.Scene();world.background=new THREE.Color("#b9dcf4");world.fog=new THREE.Fog("#b9dcf4",24,65);
  const camera=new THREE.PerspectiveCamera(38,el.clientWidth/el.clientHeight,.1,100);
  world.add(new THREE.HemisphereLight(0xffffff,0x7d8b72,2));
  const sun=new THREE.DirectionalLight(0xffffff,2.4);sun.position.set(-7,14,8);world.add(sun);
  const mat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.86});
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(80,80),mat("#79b96a"));ground.rotation.x=-Math.PI/2;ground.position.y=-.08;world.add(ground);
  const road=new THREE.Mesh(new THREE.BoxGeometry(28,.12,4),mat("#777d86"));road.position.set(0,0,2);world.add(road);
  for(let i=0;i<7;i++){const dash=new THREE.Mesh(new THREE.BoxGeometry(2,.025,.12),mat("#f7e6a1"));dash.position.set(-11+i*3.7,.08,2);world.add(dash);}
  function building(x,z,w,h,d,c,roof="#a94f48"){
   const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));body.position.set(x,h/2,z);world.add(body);
   const top=new THREE.Mesh(new THREE.ConeGeometry(Math.max(w,d)*.72,1.2,4),mat(roof));top.position.set(x,h+.6,z);top.rotation.y=Math.PI/4;world.add(top);
   for(let y=1;y<h-.2;y+=1.3)for(let xx=-w/2+.5;xx<w/2;xx+=1.1){const win=new THREE.Mesh(new THREE.BoxGeometry(.42,.48,.06),mat("#d8eaff"));win.position.set(x+xx,y,z-d/2-.04);world.add(win);}
  }
  building(-7,-5,4,5,4,"#e8c6a0");building(6,-6,5,6,4,"#e7b98d");building(-9,5,4,3.8,4,"#d6a5a0");building(9,5,4,4.5,4,"#c9b5df");
  const sign=new THREE.Mesh(new THREE.BoxGeometry(3,.8,.15),mat("#684d38"));sign.position.set(0,3,-8);world.add(sign);
  const rigs=[];
  const beatRef={index:-1};
  function box(parent,w,h,d,color,x,y,z,material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material||mat(color));m.position.set(x,y,z);parent.add(m);return m;}
  function makeCharacter(p,i){
   // R6 Plus: classic Roblox R6 block proportions, with articulated upper/lower limbs.
   const root=new THREE.Group(),shirt=mat(p.color||"#5b9de6"),skin=mat(p.skin||"#efc49e"),pants=mat(p.pants||"#30394e"),hair=mat(p.hair||"#49352e"),eye=mat("#242832"),shoe=mat(p.shoes||"#252a35");
   const torso=new THREE.Group();torso.position.y=1.2;root.add(torso);
   // Classic R6 torso: broad, square and unmistakably block-shaped.
   box(torso,1.2,1.2,.62,p.color||"#5b9de6",0,0,0,shirt);
   // Neck sits under the head without changing the square R6 silhouette.
   box(torso,.28,.18,.28,p.skin||"#efc49e",0,.68,0,skin);
   const head=new THREE.Group();head.position.set(0,.78,0);torso.add(head);
   box(head,.66,.66,.66,p.skin||"#efc49e",0,.33,0,skin);
   // Hair is built from a cap, fringe and side locks rather than a solid helmet.
   box(head,.68,.16,.68,p.hair||"#49352e",0,.68,-.015,hair);
   box(head,.68,.17,.22,p.hair||"#49352e",0,.57,.235,hair);
   box(head,.16,.32,.42,p.hair||"#49352e",-.27,.43,-.02,hair);
   box(head,.16,.28,.42,p.hair||"#49352e",.27,.45,-.02,hair);
   // Simple readable face, placed on the front surface.
   box(head,.065,.075,.025,"#242832",-.15,.34,.337,eye);box(head,.065,.075,.025,"#242832",.15,.34,.337,eye);
   const mouth=box(head,.14,.025,.02,"#9d5e50",0,.19,.342,mat("#9d5e50"));
   // Optional wearable accessories are separate meshes attached to the head/body.
   const accessory=String(p.accessory||(i===0?"beanie":i===1?"headphones":"cap")).toLowerCase();
   if(accessory.includes("cap")||accessory.includes("hat")||accessory.includes("beanie")){
    const hatColor=p.accessoryColor||"#d94e54";
    box(head,.76,.13,.76,hatColor,0,.79,0,mat(hatColor));
    box(head,.5,.18,.5,hatColor,0,.91,-.02,mat(hatColor));
    if(accessory.includes("cap"))box(head,.62,.06,.36,hatColor,0,.75,.32,mat(hatColor));
   } else if(accessory.includes("headphone")){
    const band=new THREE.Mesh(new THREE.TorusGeometry(.36,.055,8,24,Math.PI),mat(p.accessoryColor||"#333b50"));band.rotation.z=Math.PI;band.position.set(0,.57,0);head.add(band);
    box(head,.12,.25,.13,p.accessoryColor||"#333b50",-.36,.4,0);box(head,.12,.25,.13,p.accessoryColor||"#333b50",.36,.4,0);
   }
   function limb(side,arm){
    const upperPivot=new THREE.Group();upperPivot.position.set(side*(arm?.91:.3),arm?.48:-.62,0);torso.add(upperPivot);
    const width=.6,depth=.62,segment=arm?.58:.5,material=arm?shirt:pants,color=arm?(p.color||"#5b9de6"):(p.pants||"#30394e");
    box(upperPivot,width,segment,depth,color,0,-segment/2,0,material);
    const elbow=new THREE.Group();elbow.position.y=-segment/2;upperPivot.add(elbow);
    box(elbow,width,segment,depth,color,0,-segment/2,0,material);
    const end=new THREE.Group();end.position.y=-segment/2;elbow.add(end);
    if(arm){
     box(end,.34,.28,.36,p.skin||"#efc49e",0,-.12,0,skin); // simple block hand
    }else{
     box(end,.62,.2,.78,p.shoes||"#252a35",0,-.16,.06,shoe); // square shoe
    }
    return {pivot:upperPivot,joint:elbow,wrist:end};
   }
   const rig={name:p.name,root,torso,head,mouth,leftArm:limb(-1,true),rightArm:limb(1,true),leftLeg:limb(-1,false),rightLeg:limb(1,false),baseX:(i-1)*2.5,phase:i*.7};
   root.position.set(rig.baseX,0,0);world.add(root);rigs.push(rig);
  }
    const action=(scene?.action||"").toLowerCase(),dialogue=(scene?.dialogue||"").toLowerCase();
  const walking=/walk|run|leave|step|approach|move|meet|enter/.test(action);
  const reacting=/freeze|surprise|look up|discover|react|shock|flicker/.test(action);
  const talking=/talk|discuss|read|speaks|says|message|conversation/.test(action)||!!dialogue;
  let elapsed=time,last=performance.now(),frame=0,active=playing;
  const api={play(){elapsed=0;last=performance.now();active=true;setTime(0);setPlaying(true);},resume(){last=performance.now();active=true;},pause(){active=false;setPlaying(false);},seek(v){elapsed=Math.max(0,Math.min(duration,v));last=performance.now();setTime(elapsed);}};
  if(recRef)recRef.current={renderer,...api};
  const draw=(now)=>{
   frame=requestAnimationFrame(draw);const dt=Math.min(.05,(now-last)/1000);last=now;
   if(active){elapsed+=dt;if(elapsed>=duration){elapsed=duration;active=false;setPlaying(false);}setTime(elapsed);}
   const t=elapsed,progress=t/duration;
   let bi=0;for(let j=0;j<beats.length;j++){if(t>=beats[j].at)bi=j;else break;}
   if(beatRef.index!==bi){beatRef.index=bi;const b=beats[bi]||beats[0];setActiveBeat(bi);setSubtitle(b?.kind==="talk"?(b.caption||""):b?.caption||"");setShotName((b?.shot||"wide").toUpperCase()+" SHOT");}
   const beat=beats[bi]||beats[0];
   rigs.forEach((r,i)=>{
    const applies=!beat?.actor||beat.actor==="All"||beat.actor===r.name;
    const actorWalk=applies&&beat?.kind==="move"?(i===0?1:i===1?.45:0):0;
    const step=t*5+r.phase,walkBlend=actorWalk*(t<duration*.72?1:Math.max(0,(duration-t)/(duration*.28)));
    const approach=THREE.MathUtils.smoothstep(t,0.5,Math.min(2.6,duration*.42));
    const offset=i===0?(walking?approach*1.35:Math.sin(progress*Math.PI)*.28):i===1?(walking?-approach*.55:0):0;
    r.root.position.x=r.baseX+offset+Math.sin(step)*.025;
    r.root.position.y=Math.abs(Math.sin(step))*walkBlend*.075+Math.sin(t*2+r.phase)*.012;
    const faceTarget=i===0?(.3):i===1?(-.3):0;
    r.root.rotation.y=THREE.MathUtils.lerp(r.root.rotation.y,faceTarget,.035);
    r.torso.rotation.z=Math.sin(step)*.035*walkBlend+(talking&&i===0&&t>1?Math.sin(t*4)*.045:0);
    r.torso.rotation.x=reacting&&t>duration*.38?-.13:Math.sin(t*1.2+r.phase)*.018;
    r.head.rotation.x=reacting&&t>duration*.38?-.1:Math.sin(t*1.5+r.phase)*.045;
    r.head.rotation.y=Math.sin(t*.8+r.phase)*.1;
    const gesture=applies&&beat?.kind==="talk"&&t>duration*.12&&t<duration*.88;\n    r.mouth.scale.y=gesture?(0.65+Math.abs(Math.sin(t*11+r.phase))*3.2):1;
    r.leftArm.pivot.rotation.x=Math.sin(step)*.48*walkBlend+(gesture?-.35+Math.sin(t*5)*.12:0);
    r.rightArm.pivot.rotation.x=-Math.sin(step)*.48*walkBlend+(gesture?-.75+Math.sin(t*5)*.18:0);
    r.leftArm.pivot.rotation.z=.06+(gesture?.22:0);r.rightArm.pivot.rotation.z=-.06-(gesture?.18:0);
    r.leftArm.joint.rotation.x=gesture?-.35:-.08;r.rightArm.joint.rotation.x=gesture?-.6:-.08;r.leftArm.wrist.rotation.x=gesture?-.12:0;r.rightArm.wrist.rotation.x=gesture?-.12:0;
    r.leftLeg.pivot.rotation.x=Math.sin(step)*.62*walkBlend;r.rightLeg.pivot.rotation.x=-Math.sin(step)*.62*walkBlend;
    r.leftLeg.joint.rotation.x=Math.max(0,Math.sin(step))*.48*walkBlend;r.rightLeg.joint.rotation.x=Math.max(0,-Math.sin(step))*.48*walkBlend;
    if(applies&&(beat?.kind==="react"||(reacting&&t>duration*.38))){r.leftArm.pivot.rotation.z=.5;r.rightArm.pivot.rotation.z=-.5;}
   });
   const focusX=rigs.length?rigs.reduce((s,r)=>s+r.root.position.x,0)/rigs.length:0;
   const camX=focusX+Math.sin(progress*Math.PI*2)*.7;
   const close=beat?.shot==="close"||beat?.shot==="reaction",over=beat?.shot==="over";
   const targetCamera=new THREE.Vector3(camX+(close?4.7:over?-5.2:7.5),close?3.2:over?3.8:5.2,close?6.2:over?6.5:10.5);
   camera.position.lerp(targetCamera,.045);
   camera.lookAt(focusX+(over?.8:0),1.55,0);
   renderer.render(world,camera);
  };
  frame=requestAnimationFrame(draw);
  const resize=()=>{camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight);};window.addEventListener("resize",resize);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("resize",resize);renderer.dispose();if(el.contains(renderer.domElement))el.removeChild(renderer.domElement);if(recRef)recRef.current=null;};
 },[characters,scene,recRef,duration]);
 useEffect(()=>{if(recRef?.current){recRef.current.seek(time);if(playing)recRef.current.playing=true;}},[time]);
 return <div><div className="preview-canvas" ref={host}><div className="scene-chip">{scene?.place||"Town Square"} · {shotName}</div>{subtitle&&<div className="scene-subtitle">{subtitle}</div>}<div className="preview-bottom"><b>{scene?.title||"Your town story"}</b><span>ANIMATED SCENE</span></div></div><div className="beat-track">{beats.map((b,i)=><span key={i} className={i===activeBeat?"beat active":"beat"} title={b.label} style={{left:(b.at/duration*100)+"%"}}/> )}</div><div className="beat-label">{beats[activeBeat]?.label||"Scene ready"}</div><div className="timeline-controls"><button className="primary" onClick={()=>{if(playing){setPlaying(false);recRef.current?.pause?.();}else{if(time>=duration)recRef.current?.play?.();else{recRef.current?.resume?.();setPlaying(true);}}}}>{playing?"Ⅱ Pause":"▶ Play scene"}</button><input aria-label="Scene timeline" type="range" min="0" max={duration} step=".1" value={time} onChange={e=>{setTime(Number(e.target.value));recRef.current?.seek?.(Number(e.target.value));}}/><span>{time.toFixed(1)}s / {duration}s</span></div></div>;
}
export default function App(){
 const [shortFormat,setShortFormat]=useState(true);const [idea,setIdea]=useState("Nobody in town is allowed to sleep after midnight"),[story,setStory]=useState(()=>makeStory("Nobody in town is allowed to sleep after midnight")),[selected,setSelected]=useState(0),[notice,setNotice]=useState("Ready to create"),[recording,setRecording]=useState(false);
 const rendererRef=useRef(null),scene=story.scenes[selected]||story.scenes[0];
 function update(field,value){setStory(s=>({...s,scenes:s.scenes.map((x,i)=>i===selected?{...x,[field]:value}:x)}));}
 const sceneDuration=Math.max(4,Number(scene?.duration)||8);
 const sceneBeats=Array.isArray(scene?.beats)&&scene.beats.length?scene.beats:planSceneBeats(scene,sceneDuration);
 function updateBeat(index,field,value){update("beats",sceneBeats.map((b,i)=>i===index?{...b,[field]:value}:b));}
 function addBeat(){update("beats",[...sceneBeats,{at:Math.min(sceneDuration,sceneDuration*.5),label:"New action",kind:"move",shot:"tracking",caption:"",actor:"All"}]);}
 function removeBeat(index){update("beats",sceneBeats.filter((_,i)=>i!==index));}
 async function generateWithAI(){
  if(!idea.trim()){setNotice("Add a story idea first");return;}
  setNotice("AI is writing your episode…");
  try{
   const response=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idea:idea.trim()})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||"AI generation failed");
   if(!data.story||!Array.isArray(data.story.scenes)||!data.story.scenes.length)throw new Error("The AI returned an incomplete episode. Try again.");
   const next={...data.story,characters:Array.isArray(data.story.characters)&&data.story.characters.length?data.story.characters:story.characters};
   next.scenes=next.scenes.map(s=>({...s,duration:Math.max(4,Math.min(60,Number(s.duration)||8)),beats:Array.isArray(s.beats)&&s.beats.length?s.beats:planSceneBeats(s,Number(s.duration)||8)}));
   setStory(next);setSelected(0);setNotice("AI episode generated");
  }catch(error){setNotice(error.message||"Could not reach the AI service");}
 }
 function speakScene(){
  const textToSpeak=[scene?.narration,scene?.dialogue].filter(Boolean).join(" ");
  if(!("speechSynthesis" in window)||!textToSpeak){setNotice("Speech playback is unavailable in this browser.");return;}
  window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(textToSpeak);utterance.rate=.96;utterance.pitch=1.04;utterance.onstart=()=>setNotice("Playing scene voices…");utterance.onend=()=>setNotice("Voice playback finished");utterance.onerror=()=>setNotice("Voice playback stopped");window.speechSynthesis.speak(utterance);
 }
 async function capture(){
  if(!rendererRef.current)return;
  try{
   const output=document.createElement("canvas");output.width=720;output.height=1280;
   const ctx=output.getContext("2d");const stream=output.captureStream(30);
   const mime=MediaRecorder.isTypeSupported("video/webm;codecs=vp9")?"video/webm;codecs=vp9":"video/webm";
   const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5000000}),chunks=[];
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   rec.onstop=()=>{const url=URL.createObjectURL(new Blob(chunks,{type:"video/webm"})),a=document.createElement("a");a.href=url;a.download="penguin-roblox-full-short.webm";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);stream.getTracks().forEach(t=>t.stop());setRecording(false);setNotice("Full episode video exported");};
   setRecording(true);setNotice("Preparing all scenes for the Short…");rec.start(250);
   const original=selected;
   for(let i=0;i<story.scenes.length;i++){
    setSelected(i);
    await new Promise(resolve=>setTimeout(resolve,900));
    const active=rendererRef.current;
    if(!active?.renderer)continue;
    const duration=Math.max(4,Math.min(60,Number(story.scenes[i]?.duration)||8));
    active.play?.();
    const started=performance.now();
    while(performance.now()-started<duration*1000){
     const current=rendererRef.current?.renderer?.domElement;
     if(current&&current.width&&current.height){ctx.fillStyle="#101522";ctx.fillRect(0,0,720,1280);const scale=Math.min(720/current.width,1280/current.height),w=current.width*scale,h=current.height*scale;ctx.drawImage(current,(720-w)/2,(1280-h)/2,w,h);}
     await new Promise(resolve=>setTimeout(resolve,33));
    }
   }
   setSelected(original);rec.stop();
  }catch(e){setRecording(false);setNotice("Full episode recording is not supported in this browser.");}
 }
 return <div className="app-shell"><aside className="sidebar"><div className="brand"><div className="brand-icon">T</div><div><b>town ai</b><small>STORY STUDIO</small></div></div><div className="side-label">WORKSPACE</div><div className="nav active">▣ <span>Episode builder</span></div><div className="nav">◈ <span>Characters</span><em>soon</em></div><div className="nav">▤ <span>My projects</span><em>soon</em></div><div className="sidebar-foot">Prototype v0.1.0<small>AI-powered story and animation planning.</small></div></aside>
 <main className="main"><header className="topbar"><div><span className="crumb">WORKSPACE /</span> EPISODE BUILDER</div><div className="top-actions"><span className="plan">PROTOTYPE</span><span className="status-dot"/> {notice}</div></header><div className="content"><div className="heading"><div><div className="eyebrow">YOUR NEXT SHORT-FORM STORY</div><h1>Create a town story.</h1><p>Build a Roblox-style episode, one scene at a time.</p></div><div className="export-tools"><button className="format-toggle" onClick={()=>setShortFormat(v=>!v)}>{shortFormat?"9:16 SHORTS":"16:9 LANDSCAPE"}</button><button className="export" onClick={capture} disabled={recording}>{recording?"Rendering full Short…":"⇩  Export full Short"}</button></div></div>
 <section className="idea panel"><div className="panel-title"><div><span className="number">01</span><b>Story idea</b></div><small>START WITH A SIMPLE PREMISE</small></div><textarea value={idea} onChange={e=>setIdea(e.target.value)} placeholder="What happens in your town?"/><div className="idea-footer"><span>Describe the rule, mystery, or event that starts your episode.</span><button className="primary" onClick={generateWithAI}>✦ Generate with AI</button></div></section>
 <div className="workspace-grid"><section className="panel preview-panel"><div className="panel-title"><div><span className="number">02</span><b>3D town preview</b></div><small>LIVE SCENE</small></div><div className={shortFormat?"shorts-frame":"landscape-frame"}><TownPreview scene={scene} characters={story.characters} recRef={rendererRef}/></div><div className="preview-caption"><span>▣ <b>{scene?.place}</b></span><span>Three.js · Block-style world</span></div><div className="scene-narration">{scene?.narration}</div></section>
 <section className="panel editor"><div className="panel-title"><div><span className="number">03</span><b>Scene editor</b></div><small>{story.scenes.length} SCENES</small></div><div className="scene-list">{story.scenes.map((s,i)=><button key={i} className={"scene-row "+(selected===i?"selected":"")} onClick={()=>setSelected(i)}><span className="scene-num">{String(i+1).padStart(2,"0")}</span><span><b>{s.title}</b><small>{s.place}</small></span><span className="chev">›</span></button>)}</div>{scene&&<div className="fields"><label>SCENE TITLE<input value={scene.title} onChange={e=>update("title",e.target.value)}/></label><label>LOCATION<input value={scene.place} onChange={e=>update("place",e.target.value)}/></label><label>NARRATION<textarea value={scene.narration} onChange={e=>update("narration",e.target.value)}/></label><label>DIALOGUE<textarea value={scene.dialogue} onChange={e=>update("dialogue",e.target.value)}/></label><button className="secondary voice-button" onClick={speakScene}>▶ Play narration & dialogue</button><label>SCENE LENGTH (SECONDS)<input type="number" min="4" max="60" value={scene.duration||8} onChange={e=>update("duration",Math.max(4,Math.min(60,Number(e.target.value)||8)))}/></label><label>VISUAL ACTION<textarea value={scene.action} onChange={e=>update("action",e.target.value)}/><small className="field-hint">Use action verbs such as walks, notices, talks, reacts, or looks up. Town AI turns these into timed scene beats.</small></label></div>}
 <div className="cue-editor">
  <div className="cue-heading"><div><b>Animation timeline</b><small>EDIT CHARACTER ACTIONS & CAMERA SHOTS</small></div><button className="secondary" onClick={addBeat}>＋ Add cue</button></div>
  {sceneBeats.map((beat,i)=><div className="cue-row" key={i}>
   <span className="cue-index">{String(i+1).padStart(2,"0")}</span>
   <input aria-label="Cue time" className="cue-time" type="number" min="0" max={sceneDuration} step=".1" value={Number(beat.at).toFixed(1)} onChange={e=>updateBeat(i,"at",Math.min(sceneDuration,Math.max(0,Number(e.target.value)||0)))}/>
   <input aria-label="Cue name" className="cue-name" value={beat.label||""} onChange={e=>updateBeat(i,"label",e.target.value)}/>
   <select aria-label="Character" value={beat.actor||"All"} onChange={e=>updateBeat(i,"actor",e.target.value)}><option>All</option>{story.characters.map(c=><option key={c.name}>{c.name}</option>)}</select>
   <select aria-label="Action" value={beat.kind||"hold"} onChange={e=>updateBeat(i,"kind",e.target.value)}><option value="establish">Establish</option><option value="move">Walk / move</option><option value="notice">Notice</option><option value="talk">Talk / gesture</option><option value="react">React</option><option value="hold">Hold</option></select>
   <select aria-label="Camera shot" value={beat.shot||"wide"} onChange={e=>updateBeat(i,"shot",e.target.value)}><option value="wide">Wide</option><option value="tracking">Tracking</option><option value="over">Over shoulder</option><option value="close">Close-up</option><option value="reaction">Reaction</option></select>
   <button className="cue-delete" aria-label="Remove cue" onClick={()=>removeBeat(i)}>×</button>
   <input className="cue-caption" aria-label="Dialogue or caption" placeholder="Dialogue / on-screen caption" value={beat.caption||""} onChange={e=>updateBeat(i,"caption",e.target.value)}/>
  </div>)}
 </div>
 </section></div>
 <section className="panel cast"><div className="panel-title"><div><span className="number">04</span><b>Episode cast</b></div><small>{story.characters.length} CHARACTERS</small></div><div className="cast-grid">{story.characters.map(c=><div className="cast-card" key={c.name}><div className="avatar" style={{"--shirt":c.color}}/><div><b>{c.name}</b><small>{c.role}</small></div></div>)}</div></section><footer>Town AI Studio · Prototype v0.1.0 <span>AI story planning uses your configured server-side model · full Short export and browser voice preview are available; generated voice audio is not embedded in exported video yet</span></footer></div></main></div>;
}