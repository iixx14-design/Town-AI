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
function TownPreview({scene,characters,recRef}) {
 const host=useRef(null);
 useEffect(()=>{
  const el=host.current; if(!el)return;
  const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2)); renderer.setSize(el.clientWidth,el.clientHeight); renderer.outputColorSpace=THREE.SRGBColorSpace; el.appendChild(renderer.domElement);
  const world=new THREE.Scene(); world.background=new THREE.Color("#b9dcf4"); world.fog=new THREE.Fog("#b9dcf4",22,55);
  const camera=new THREE.PerspectiveCamera(42,el.clientWidth/el.clientHeight,.1,100); camera.position.set(11,9,15); camera.lookAt(0,1.5,0);
  world.add(new THREE.HemisphereLight(0xffffff,0x7d8b72,2));
  const sun=new THREE.DirectionalLight(0xffffff,2.4); sun.position.set(-7,14,8); world.add(sun);
  const mat=(c,rough=.86)=>new THREE.MeshStandardMaterial({color:c,roughness:rough});
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(80,80),mat("#79b96a")); ground.rotation.x=-Math.PI/2; ground.position.y=-.08; world.add(ground);
  const road=new THREE.Mesh(new THREE.BoxGeometry(28,.12,4),mat("#777d86")); road.position.set(0,0,2); world.add(road);
  for(let i=0;i<7;i++){const dash=new THREE.Mesh(new THREE.BoxGeometry(2,.025,.12),mat("#f7e6a1"));dash.position.set(-11+i*3.7,.08,2);world.add(dash);}
  function building(x,z,w,h,d,c,roof="#a94f48"){
   const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));body.position.set(x,h/2,z);world.add(body);
   const top=new THREE.Mesh(new THREE.ConeGeometry(Math.max(w,d)*.72,1.2,4),mat(roof));top.position.set(x,h+.6,z);top.rotation.y=Math.PI/4;world.add(top);
   for(let y=1;y<h-.2;y+=1.3)for(let xx=-w/2+.5;xx<w/2;xx+=1.1){const win=new THREE.Mesh(new THREE.BoxGeometry(.42,.48,.06),mat("#d8eaff"));win.position.set(x+xx,y,z-d/2-.04);world.add(win);}
  }
  building(-7,-5,4,5,4,"#e8c6a0");building(6,-6,5,6,4,"#e7b98d");building(-9,5,4,3.8,4,"#d6a5a0");building(9,5,4,4.5,4,"#c9b5df");
  const rigs=[];
  function box(parent,w,h,d,color,x,y,z,materialOverride){
   const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),materialOverride||mat(color));
   mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  function makeCharacter(p,i){
   const root=new THREE.Group(), shirt=mat(p.color), skin=mat("#efc49e"), pants=mat("#30394e"), hairMat=mat(p.hair||"#49352e");
   const torso=new THREE.Group();torso.position.y=1.48;root.add(torso);
   box(torso,.92,1.05,.46,p.color,0,0,0,shirt);
   const neck=box(torso,.22,.16,.22,"#efc49e",0,.59,0,skin);
   const headPivot=new THREE.Group();headPivot.position.set(0,.68,0);torso.add(headPivot);
   box(headPivot,.72,.72,.68,"#efc49e",0,.34,0,skin);
   box(headPivot,.76,.22,.72,p.hair||"#49352e",0,.78,-.015,hairMat);
   box(headPivot,.76,.18,.18,p.hair||"#49352e",0,.61,-.27,hairMat);
   const eyeMat=mat("#242832",.45);
   box(headPivot,.07,.07,.025,"#242832",-.17,.36,.346,eyeMat);
   box(headPivot,.07,.07,.025,"#242832",.17,.36,.346,eyeMat);
   function limb(side,isArm){
    const pivot=new THREE.Group();
    pivot.position.set(side*(isArm?.57:.25),isArm?.43:-.53,0);
    torso.add(pivot);
    const width=isArm?.34:.39, depth=isArm?.38:.42, upper=isArm?.48:.48, lower=isArm?.43:.48;
    const color=isArm?p.color:"#30394e", material=isArm?shirt:pants;
    box(pivot,width,upper,depth,color,0,-upper/2,0,material);
    const elbow=new THREE.Group();elbow.position.y=-upper; pivot.add(elbow);
    box(elbow,width*.96,lower,depth,color,0,-lower/2,0,material);
    if(isArm)box(elbow,width*.9,.12,depth*.94,"#efc49e",0,-lower+.03,0,skin);
    return {pivot,elbow};
   }
   const leftArm=limb(-1,true),rightArm=limb(1,true),leftLeg=limb(-1,false),rightLeg=limb(1,false);
   root.position.set(-2.5+i*2.5,0,0);world.add(root);
   rigs.push({root,torso,headPivot,leftArm,rightArm,leftLeg,rightLeg,phase:i*.9});
  }
  (characters||[]).forEach(makeCharacter);
  const sign=new THREE.Mesh(new THREE.BoxGeometry(3,.8,.15),mat("#684d38"));sign.position.set(0,3,-8);world.add(sign);
  let frame; const clock=new THREE.Clock();
  const actionText=(scene?.action||"").toLowerCase();
  const isWalking=/walk|run|leave|step|approach|move/.test(actionText);
  const isReacting=/freeze|surprise|look up|discover|react|shock/.test(actionText);
  const isTalking=/talk|discuss|read|speaks|says|message/.test(actionText);
  const draw=()=>{
   frame=requestAnimationFrame(draw);
   const t=clock.getElapsedTime();
   rigs.forEach((r)=>{
    const wave=t*2.1+r.phase;
    const walk=isWalking?1:.18;
    const talk=isTalking?1:.22;
    const react=isReacting?1:0;
    r.root.position.y=Math.abs(Math.sin(wave*walk))* (isWalking?.055:.018);
    r.torso.rotation.z=Math.sin(wave*.65)*.035 + Math.sin(wave*walk)*.035*walk;
    r.torso.rotation.x=react?-.09+Math.sin(wave*1.7)*.035:Math.sin(wave*.8)*.025;
    r.headPivot.rotation.x=Math.sin(wave*.8)*.07-(talk*.045);
    r.headPivot.rotation.y=Math.sin(wave*.55)*.12+(react?Math.sin(wave*1.4)*.08:0);
    r.leftArm.pivot.rotation.x=Math.sin(wave*walk)*.42*walk + Math.sin(wave*1.4)*.08;
    r.rightArm.pivot.rotation.x=-Math.sin(wave*walk)*.42*walk + Math.sin(wave*1.2)*.08;
    r.leftArm.pivot.rotation.z=.06+Math.sin(wave*.9)*.07+(talk?.1:0);
    r.rightArm.pivot.rotation.z=-.06-Math.sin(wave*.9)*.07-(talk?.1:0);
    r.leftArm.elbow.rotation.x=-.12-(talk?.28:0)-(react?.16:0)+Math.sin(wave*1.3)*.06;
    r.rightArm.elbow.rotation.x=-.12-(talk?.5:0)-(react?.16:0)+Math.sin(wave*1.1)*.06;
    r.leftLeg.pivot.rotation.x=Math.sin(wave*walk)*.48*walk;
    r.rightLeg.pivot.rotation.x=-Math.sin(wave*walk)*.48*walk;
    r.leftLeg.elbow.rotation.x=Math.max(0,Math.sin(wave*walk))*.35*walk;
    r.rightLeg.elbow.rotation.x=Math.max(0,-Math.sin(wave*walk))*.35*walk;
   });
   renderer.render(world,camera);
  };draw();
  if(recRef)recRef.current=renderer;
  const resize=()=>{camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight);};window.addEventListener("resize",resize);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("resize",resize);renderer.dispose();el.removeChild(renderer.domElement);if(recRef)recRef.current=null;};
 },[characters,scene,recRef]);
 return <div className="preview-canvas" ref={host}><div className="scene-chip">{scene?.place||"Town Square"}</div><div className="preview-bottom"><b>{scene?.title||"Your town story"}</b><span>R6-STYLE CHARACTER PREVIEW</span></div></div>;
}
export default function App(){
 const [idea,setIdea]=useState("Nobody in town is allowed to sleep after midnight"),[story,setStory]=useState(()=>makeStory("Nobody in town is allowed to sleep after midnight")),[selected,setSelected]=useState(0),[notice,setNotice]=useState("Ready to create"),[recording,setRecording]=useState(false);
 const rendererRef=useRef(null),scene=story.scenes[selected]||story.scenes[0];
 function update(field,value){setStory(s=>({...s,scenes:s.scenes.map((x,i)=>i===selected?{...x,[field]:value}:x)}));}
 async function capture(){const renderer=rendererRef.current;if(!renderer)return;try{const stream=renderer.domElement.captureStream(30),rec=new MediaRecorder(stream,{mimeType:"video/webm"}),chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onstop=()=>{const url=URL.createObjectURL(new Blob(chunks,{type:"video/webm"})),a=document.createElement("a");a.href=url;a.download="town-ai-preview.webm";a.click();URL.revokeObjectURL(url);setRecording(false);setNotice("Preview exported");};rec.start();setRecording(true);setNotice("Recording an 8-second preview…");setTimeout(()=>rec.stop(),8000);}catch(e){setNotice("Recording is not supported in this browser.");setRecording(false);}}
 return <div className="app-shell"><aside className="sidebar"><div className="brand"><div className="brand-icon">T</div><div><b>town ai</b><small>STORY STUDIO</small></div></div><div className="side-label">WORKSPACE</div><div className="nav active">▣ <span>Episode builder</span></div><div className="nav">◈ <span>Characters</span><em>soon</em></div><div className="nav">▤ <span>My projects</span><em>soon</em></div><div className="sidebar-foot">Prototype v0.1.0<small>Stories start in a small town.</small></div></aside>
 <main className="main"><header className="topbar"><div><span className="crumb">WORKSPACE /</span> EPISODE BUILDER</div><div className="top-actions"><span className="plan">PROTOTYPE</span><span className="status-dot"/> {notice}</div></header><div className="content"><div className="heading"><div><div className="eyebrow">YOUR NEXT SHORT-FORM STORY</div><h1>Create a town story.</h1><p>Build a Roblox-style episode, one scene at a time.</p></div><button className="export" onClick={capture} disabled={recording}>{recording?"Recording…":"⇩  Export preview"}</button></div>
 <section className="idea panel"><div className="panel-title"><div><span className="number">01</span><b>Story idea</b></div><small>START WITH A SIMPLE PREMISE</small></div><textarea value={idea} onChange={e=>setIdea(e.target.value)} placeholder="What happens in your town?"/><div className="idea-footer"><span>Describe the rule, mystery, or event that starts your episode.</span><button className="primary" onClick={()=>{setStory(makeStory(idea));setSelected(0);setNotice("New story generated locally");}}>✦ Generate story</button></div></section>
 <div className="workspace-grid"><section className="panel preview-panel"><div className="panel-title"><div><span className="number">02</span><b>3D town preview</b></div><small>LIVE SCENE</small></div><TownPreview scene={scene} characters={story.characters} recRef={rendererRef}/><div className="preview-caption"><span>▣ <b>{scene?.place}</b></span><span>Three.js · Block-style world</span></div><div className="scene-narration">{scene?.narration}</div></section>
 <section className="panel editor"><div className="panel-title"><div><span className="number">03</span><b>Scene editor</b></div><small>{story.scenes.length} SCENES</small></div><div className="scene-list">{story.scenes.map((s,i)=><button key={i} className={"scene-row "+(selected===i?"selected":"")} onClick={()=>setSelected(i)}><span className="scene-num">{String(i+1).padStart(2,"0")}</span><span><b>{s.title}</b><small>{s.place}</small></span><span className="chev">›</span></button>)}</div>{scene&&<div className="fields"><label>SCENE TITLE<input value={scene.title} onChange={e=>update("title",e.target.value)}/></label><label>LOCATION<input value={scene.place} onChange={e=>update("place",e.target.value)}/></label><label>NARRATION<textarea value={scene.narration} onChange={e=>update("narration",e.target.value)}/></label><label>DIALOGUE<textarea value={scene.dialogue} onChange={e=>update("dialogue",e.target.value)}/></label><label>VISUAL ACTION<textarea value={scene.action} onChange={e=>update("action",e.target.value)}/></label></div>}</section></div>
 <section className="panel cast"><div className="panel-title"><div><span className="number">04</span><b>Episode cast</b></div><small>{story.characters.length} CHARACTERS</small></div><div className="cast-grid">{story.characters.map(c=><div className="cast-card" key={c.name}><div className="avatar" style={{"--shirt":c.color}}/><div><b>{c.name}</b><small>{c.role}</small></div></div>)}</div></section><footer>Town AI Studio · Prototype v0.1.0 <span>Story generation runs locally · AI services and full video rendering are future integrations</span></footer></div></main></div>;
}