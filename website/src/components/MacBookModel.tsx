"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { asset } from "@/content/site";
import { LAPTOP_ROWS } from "@/lib/laptop-layout";
import type * as Three from "three";

type Props = {
  children: ReactNode; text: string; live: boolean; packName: string; loading: boolean; panelOpen: boolean;
  choices: {id:string;name:string}[]; activeKeys: RefObject<Set<string>>; sceneRef: RefObject<HTMLElement|null>;
  onActivate:()=>void; onPress:(code:string,ch:string|null)=>void; onRelease:(code:string)=>void;
  onTogglePanel:()=>void; onChoose:(id:string)=>void;
};

export function MacBookModel(props:Props){
  const host=useRef<HTMLDivElement>(null), current=useRef(props);current.current=props;
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const container=host.current;if(!container)return;
    let cancelled=false,dispose:(()=>void)|undefined;
    const start=async()=>{
      const [T,{RoundedBoxGeometry},{RoomEnvironment}]=await Promise.all([import("three"),import("three/examples/jsm/geometries/RoundedBoxGeometry.js"),import("three/examples/jsm/environments/RoomEnvironment.js")]);
      if(cancelled)return;
      let renderer:Three.WebGLRenderer;
      try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});}catch{return;}
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=0.95;
      renderer.domElement.setAttribute("aria-hidden","true");container.prepend(renderer.domElement);
      const scene=new T.Scene(),root=new T.Group();scene.add(root);
      root.rotation.y=-0.055;
      const camera=new T.OrthographicCamera(-10,10,8,-8,.1,100);camera.position.set(0,15.5,28);camera.lookAt(0,5.3,-.3);
      const resources:{dispose():void}[]=[];
      const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.06);scene.environment=env.texture;resources.push(env);room.dispose();pmrem.dispose();
      const keyLight=new T.DirectionalLight(0xffffff,2.3);keyLight.position.set(-12,20,10);scene.add(keyLight);
      const rim=new T.DirectionalLight(0xdbe7ed,2);rim.position.set(12,10,-12);scene.add(rim);scene.add(new T.AmbientLight(0xffffff,.35));
      const material=(color:string,metalness=0,roughness=.35)=>{const m=new T.MeshPhysicalMaterial({color,metalness,roughness,clearcoat:metalness>.5?.18:0,envMapIntensity:.9});resources.push(m);return m;};
      const aluminum=material("#9ca0a4",.88,.32),edge=material("#b6bac0",.92,.23),black=material("#101114",.15,.30),rubber=material("#08090b",0,.8);
      const add=(g:Three.BufferGeometry,m:Three.Material,parent:Three.Group,x=0,y=0,z=0)=>{resources.push(g);const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);parent.add(mesh);return mesh;};
      const box=(w:number,h:number,d:number,m:Three.Material,parent:Three.Group,x=0,y=0,z=0,r=.04)=>add(new RoundedBoxGeometry(w,h,d,4,r),m,parent,x,y,z);
      // Subtle brushed finish, kept below the resolution at which it becomes glitter.
      const noise=document.createElement("canvas");noise.width=noise.height=128;const nx=noise.getContext("2d")!;
      const noiseData=nx.createImageData(128,128);for(let i=0;i<noiseData.data.length;i+=4){const n=181+Math.random()*13;noiseData.data[i]=noiseData.data[i+1]=noiseData.data[i+2]=n;noiseData.data[i+3]=255;}nx.putImageData(noiseData,0,0);
      const finish=new T.CanvasTexture(noise);finish.wrapS=finish.wrapT=T.RepeatWrapping;finish.repeat.set(8,8);resources.push(finish);aluminum.roughnessMap=finish;aluminum.bumpMap=finish;aluminum.bumpScale=.004;
      box(16.3,.54,11.2,aluminum,root,0,0,0,.23);
      box(16.28,.07,11.15,edge,root,0,.25,0,.20);
      box(15.99,.035,10.91,aluminum,root,0,.303,0,.17);
      // The seam, finger recess, ports and connector inserts are separate geometry.
      box(16.1,.02,10.98,material("#555a5e",.7,.3),root,0,-.2,0,.17);
      box(2.2,.13,.15,material("#73787c",.8,.25),root,0,.24,5.56,.06);
      for(const z of [-4.3,-2.8,-1.7])box(.025,.13,z===-4.3?.8:.55,rubber,root,-8.15,-.01,z,.02);
      for(const [z,len] of [[-4.1,.82],[-2.65,.54],[-.9,1.18]])box(.025,.13,len,rubber,root,8.15,-.01,z,.025);
      const jack=add(new T.CylinderGeometry(.09,.09,.035,24),rubber,root,-8.16,-.02,-.25);jack.rotation.z=Math.PI/2;
      const hinge=add(new T.CylinderGeometry(.19,.19,12.8,32),black,root,0,.38,-5.18);hinge.rotation.z=Math.PI/2;
      // Oversized Force Touch trackpad: a fine bevel with almost no contrast jump.
      box(6.45,.025,3.48,material("#737a80",.8,.3),root,0,.33,3.01,.15);
      box(6.40,.026,3.43,material("#a5a9ac",.8,.36),root,0,.344,3.01,.145);
      // Perforated speaker grilles, not rows of painted dashes.
      const grilleCanvas=document.createElement("canvas");grilleCanvas.width=96;grilleCanvas.height=512;const gc=grilleCanvas.getContext("2d")!;
      gc.fillStyle="#969ba0";gc.fillRect(0,0,96,512);gc.fillStyle="#363b40";
      for(let y=3;y<512;y+=7)for(let x=3;x<96;x+=7){gc.beginPath();gc.arc(x,y,1.25,0,Math.PI*2);gc.fill();}
      const grilleTexture=new T.CanvasTexture(grilleCanvas);grilleTexture.colorSpace=T.SRGBColorSpace;resources.push(grilleTexture);
      const grilleMat=new T.MeshStandardMaterial({map:grilleTexture,metalness:.65,roughness:.48});resources.push(grilleMat);
      for(const side of [-1,1]){const grille=add(new T.PlaneGeometry(.70,5.62),grilleMat,root,side*7.11,.341,-1.68);grille.rotation.x=-Math.PI/2;}
      box(13.05,.04,5.95,rubber,root,0,.345,-1.58,.12);
      const keyMat=material("#050607",.02,.52),glowMat=new T.MeshBasicMaterial({color:"#8bdfc0",transparent:true,opacity:.65});resources.push(glowMat);keyMat.envMapIntensity=.25;
      const keys:{code:string;mesh:Three.Mesh;glow:Three.Mesh;y:number}[]=[];
      const clickable:Three.Object3D[]=[];
      // A single label atlas keeps the complete keyboard light on GPU memory.
      const atlas=document.createElement("canvas");atlas.width=atlas.height=1024;const ac=atlas.getContext("2d")!;
      ac.fillStyle="#dbdedf";ac.textAlign="center";ac.textBaseline="middle";
      const labels=LAPTOP_ROWS.flat().map(k=>k[0]);
      labels.forEach((label,i)=>{ac.font=`${label.length>3?22:31}px Arial`;ac.fillText(label==="▲▼"?"▲":label,(i%8)*128+64,Math.floor(i/8)*96+48);});
      const atlasTexture=new T.CanvasTexture(atlas);atlasTexture.colorSpace=T.SRGBColorSpace;resources.push(atlasTexture);
      const labelMat=new T.MeshBasicMaterial({map:atlasTexture,transparent:true,depthWrite:false});resources.push(labelMat);
      let labelIndex=0;
      LAPTOP_ROWS.forEach((row,r)=>{
        const total=row.reduce((sum,k)=>sum+k[1],0),unit=12.5/total;let x=-6.25;
        row.forEach(([label,width,kind,rawCode])=>{
          const code=rawCode??(kind==="arrows"?"ArrowUp":"TouchID");
          const w=width*unit-.075;let d=r===0?.68:.77,z=-4.14+r*.94;if(kind==="arrows") { d=.33;z-=.21; } else if(code==="ArrowLeft"||code==="ArrowRight") { d=.33;z+=.21; }
          const key=box(w,.105,d,keyMat,root,x+width*unit/2,.42,z,.055);key.userData={code,ch:label.length===1?label:code==="Space"?" ":null};clickable.push(key);
          const glow=box(w+.018,.018,d+.018,glowMat,root,key.position.x,.372,z,.06);glow.visible=false;
          const lg=new T.PlaneGeometry(Math.min(w*.85,.75),.56);resources.push(lg);const uv=lg.getAttribute("uv");
          for(let j=0;j<uv.count;j++)uv.setXY(j,(labelIndex%8+uv.getX(j))/8,1-(Math.floor(labelIndex/8)+1-uv.getY(j))*96/1024);
          const legend=new T.Mesh(lg,labelMat);legend.rotation.x=-Math.PI/2;legend.position.set(0,.055,0);key.add(legend);
          if(kind==="touch"){legend.visible=false;const ring=add(new T.TorusGeometry(.20,.014,6,32),material("#555b60",.7,.3),root,key.position.x,.48,z);ring.rotation.x=Math.PI/2;}
          keys.push({code,mesh:key,glow,y:.42});
          if(kind==="arrows") {
            const lower=box(w,.105,.33,keyMat,root,key.position.x,.42,z+.42,.045);lower.userData={code:"ArrowDown",ch:null};clickable.push(lower);
            const downLegend=new T.Mesh(lg.clone(),labelMat);resources.push(downLegend.geometry);downLegend.rotation.set(-Math.PI/2,0,Math.PI);downLegend.position.y=.055;lower.add(downLegend);
            const lowerGlow=box(w+.018,.018,.35,glowMat,root,key.position.x,.372,z+.42,.045);lowerGlow.visible=false;
            keys.push({code:"ArrowDown",mesh:lower,glow:lowerGlow,y:.42});
          }
          x+=width*unit;labelIndex++;
        });
      });
      const lid=new T.Group();lid.position.set(0,.40,-5.20);lid.rotation.x=-.16;root.add(lid);
      box(15.75,10.50,.16,aluminum,lid,0,5.25,0,.20);
      box(15.59,10.34,.07,material("#08090b",.04,.22),lid,0,5.25,.101,.18);
      const screenCanvas=document.createElement("canvas");screenCanvas.width=2048;screenCanvas.height=1328;const sc=screenCanvas.getContext("2d")!;
      const texture=new T.CanvasTexture(screenCanvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=renderer.capabilities.getMaxAnisotropy();resources.push(texture);
      const screenMat=new T.MeshBasicMaterial({map:texture,toneMapped:false});resources.push(screenMat);
      const shape=new T.Shape(),sw=15.27,sh=9.91,sr=.13;
      shape.moveTo(-sw/2+sr,-sh/2);shape.lineTo(sw/2-sr,-sh/2);shape.quadraticCurveTo(sw/2,-sh/2,sw/2,-sh/2+sr);shape.lineTo(sw/2,sh/2-sr);shape.quadraticCurveTo(sw/2,sh/2,sw/2-sr,sh/2);shape.lineTo(-sw/2+sr,sh/2);shape.quadraticCurveTo(-sw/2,sh/2,-sw/2,sh/2-sr);shape.lineTo(-sw/2,-sh/2+sr);shape.quadraticCurveTo(-sw/2,-sh/2,-sw/2+sr,-sh/2);
      const sg=new T.ShapeGeometry(shape),pos=sg.getAttribute("position"),uvs=sg.getAttribute("uv");for(let i=0;i<pos.count;i++)uvs.setXY(i,(pos.getX(i)+sw/2)/sw,(pos.getY(i)+sh/2)/sh);
      const screen=add(sg,screenMat,lid,0,5.29,.146);clickable.push(screen);
      // Glass edge reflections and camera are intentionally restrained.
      const glassMat=new T.MeshPhysicalMaterial({color:"#e3edf8",transparent:true,opacity:.025,metalness:.35,roughness:.13,clearcoat:1,depthWrite:false});resources.push(glassMat);
      add(sg.clone(),glassMat,lid,0,5.29,.152);
      const cameraLens=add(new T.CylinderGeometry(.035,.035,.016,20),material("#162735",.8,.13),lid,0,10.055,.18);cameraLens.rotation.x=Math.PI/2;
      const brand=new Image();brand.src=asset("/brand.svg");let forceDraw=true;brand.onload=()=>{forceDraw=true;};
      const dockImages=Array.from(container.querySelectorAll(".mac-dock .app")).map(app=>{
        const image=new Image();const svg=app.querySelector("svg"),img=app.querySelector("img");
        if(svg){const copy=svg.cloneNode(true) as SVGElement;copy.setAttribute("xmlns","http://www.w3.org/2000/svg");copy.setAttribute("width","128");copy.setAttribute("height","128");image.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;}
        else if(img)image.src=img.src;
        image.onload=()=>{forceDraw=true;};return image;
      });
      const round=(x:number,y:number,w:number,h:number,r:number,fill:string)=>{sc.fillStyle=fill;sc.beginPath();sc.roundRect(x,y,w,h,r);sc.fill();};
      const drawScreen=()=>{
        const p=current.current;
        const wallpaper=sc.createLinearGradient(0,0,2048,1328);wallpaper.addColorStop(0,"#1a3435");wallpaper.addColorStop(.5,"#244349");wallpaper.addColorStop(1,"#80a599");sc.fillStyle=wallpaper;sc.fillRect(0,0,2048,1328);
        // Broad translucent ribbons give the screen a macOS desktop, rather than a flat fill.
        for(let i=0;i<4;i++){sc.save();sc.translate(1300+i*110,800);sc.rotate(-.52);const g=sc.createLinearGradient(-500,0,500,0);g.addColorStop(0,"#dae2ca00");g.addColorStop(.5,`rgba(172,201,184,${.08+i*.025})`);g.addColorStop(1,"#dae2ca00");sc.fillStyle=g;sc.beginPath();sc.ellipse(0,0,500-i*65,1250,0,0,Math.PI*2);sc.fill();sc.restore();}
        sc.fillStyle="#0b17194d";sc.fillRect(0,0,2048,45);sc.fillStyle="#f0f2f1";sc.font="500 24px Arial";sc.fillText("Notes",58,30);sc.font="23px Arial";sc.fillText("File    Edit    Format    View    Window    Help",150,30);sc.fillText("Wi-Fi    100%     9:41",1740,30);
        if(brand.complete&&brand.naturalWidth)sc.drawImage(brand,1665,9,28,28);
        round(925,0,198,52,0,"#08090b");
        // Notes, using the same text as the accessible DOM fallback.
        sc.save();sc.shadowColor="#0007";sc.shadowBlur=58;sc.shadowOffsetY=22;round(190,205,1150,790,22,"#17191beF");sc.restore();
        round(190,205,1150,72,22,"#26292b");sc.fillStyle="#26292b";sc.fillRect(190,247,1150,30);
        ["#fb625d","#f5bc4e","#35c96a"].forEach((c,i)=>{sc.fillStyle=c;sc.beginPath();sc.arc(220+i*31,242,9,0,Math.PI*2);sc.fill();});
        sc.fillStyle="#a0a8aa";sc.font="22px Arial";sc.fillText("Notes",711,250);
        sc.fillStyle="#111315";sc.fillRect(190,277,215,696);sc.fillStyle="#8d9699";sc.font="23px Arial";sc.fillText("Folders",215,322);round(205,343,185,46,8,"#3b4442");sc.fillStyle="#e5ece7";sc.fillText("All Notes",222,374);sc.fillStyle="#919b9c";sc.fillText("Clackboard",222,429);
        sc.fillStyle="#a9b0ae";sc.font="19px Arial";sc.fillText("Today at 9:41 AM",770,319);sc.fillStyle="#f1f0e9";sc.font="500 49px Arial";sc.fillText(p.live?"Your turn":"Clackboard",455,391);
        sc.font="32px Arial";const words=(p.text||" ").split(/(\s+)/);let line="",yy=461;for(const word of words){if(sc.measureText(line+word).width>805||word.includes("\n")){sc.fillText(line,455,yy);yy+=48;line=word.trimStart();}else line+=word;}sc.fillText(line,455,yy);sc.fillStyle="#8dddc2";sc.fillRect(455+sc.measureText(line).width+3,yy-29,2,36);
        round(749,77,548,57,28,"#080b0bf2");sc.fillStyle="#b9e5d0";sc.font="24px Arial";sc.fillText(p.loading?"Loading recording…":p.packName,779,114);
        // Dock icons remain intentionally small, as on the physical display.
        round(432,1195,1184,105,25,"#e0e9e337");const colors=["#429bfa","#e8e8e4","#6ebaff","#49c96c","#f4f2df","#e75a73","#a7a8ae","#32423a","#ccd6d0"];
        dockImages.forEach((image,i)=>{const xx=455+i*(1107/Math.max(1,dockImages.length-1));if(image.complete&&image.naturalWidth)sc.drawImage(image,xx,1210,77,77);else round(xx,1210,77,77,17,colors[i%colors.length]);});
        if(p.panelOpen){round(1310,60,655,705,20,"#1c2424f7");sc.fillStyle="#f1f4ef";sc.font="500 30px Arial";sc.fillText("Clackboard",1345,112);p.choices.forEach((choice,i)=>{if(choice.name===p.packName)round(1326,137+i*73,623,67,9,"#315449");sc.fillStyle="#dbe6df";sc.font="25px Arial";sc.fillText(choice.name,1347,179+i*73);});}
        texture.needsUpdate=true;
      };
      let visible=true,px=0,py=0,pressCode:string|null=null,last=0,lastScreen="";
      const reduced=matchMedia("(prefers-reduced-motion: reduce)");
      const resize=()=>{const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;renderer.setSize(w,h);const worldWidth=20.5,worldHeight=worldWidth*h/w;camera.left=-worldWidth/2;camera.right=worldWidth/2;camera.top=worldHeight/2;camera.bottom=-worldHeight/2;camera.updateProjectionMatrix();};
      const ro=new ResizeObserver(resize);ro.observe(container);resize();const io=new IntersectionObserver(([e])=>visible=e.isIntersecting);io.observe(container);
      const pointerMove=(e:PointerEvent)=>{const r=container.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5;};
      const pointerLeave=()=>{px=py=0;};
      const ray=new T.Raycaster();
      const pointerDown=(e:PointerEvent)=>{
        if(!(e.target instanceof HTMLCanvasElement))return;const r=container.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const hit=ray.intersectObjects(clickable,false)[0];current.current.onActivate();
        if(hit?.object===screen&&hit.uv){const sx=hit.uv.x*2048,sy=(1-hit.uv.y)*1328;if(current.current.panelOpen&&sx>1310&&sx<1965&&sy>=137&&sy<721){const index=Math.floor((sy-137)/73);const choice=current.current.choices[index];if(choice)current.current.onChoose(choice.id);}else if(sy<55&&sx>1625&&sx<1730)current.current.onTogglePanel();}
        else if(hit?.object.userData.code){pressCode=hit.object.userData.code;current.current.onPress(pressCode!,hit.object.userData.ch??null);}
      };
      const pointerUp=()=>{if(pressCode)current.current.onRelease(pressCode);pressCode=null;};
      container.addEventListener("pointermove",pointerMove);container.addEventListener("pointerleave",pointerLeave);container.addEventListener("pointerdown",pointerDown);window.addEventListener("pointerup",pointerUp);window.addEventListener("pointercancel",pointerUp);window.addEventListener("blur",pointerUp);
      renderer.setAnimationLoop((now)=>{
        if(!visible||document.hidden||now-last<32)return;last=now;
        const p=current.current,screenKey=[p.text,p.live,p.packName,p.loading,p.panelOpen].join("|");if(forceDraw||lastScreen!==screenKey){drawScreen();lastScreen=screenKey;forceDraw=false;}
        keys.forEach(k=>{const on=p.activeKeys.current.has(k.code);const target=k.y-(on ? .055 : 0);k.mesh.position.y+=(target-k.mesh.position.y)*.42;k.glow.visible=on;});
        if(!reduced.matches){root.rotation.y+=(-.055+px*.035-root.rotation.y)*.04;root.rotation.x+=(py*.012-root.rotation.x)*.04;}
        renderer.render(scene,camera);
      });
      setReady(true);
      dispose=()=>{renderer.setAnimationLoop(null);ro.disconnect();io.disconnect();container.removeEventListener("pointermove",pointerMove);container.removeEventListener("pointerleave",pointerLeave);container.removeEventListener("pointerdown",pointerDown);window.removeEventListener("pointerup",pointerUp);window.removeEventListener("pointercancel",pointerUp);window.removeEventListener("blur",pointerUp);resources.forEach(r=>r.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
    };
    const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){observer.disconnect();void start().catch(()=>{});}},{rootMargin:"200px"});observer.observe(container);
    return()=>{cancelled=true;observer.disconnect();dispose?.();};
  },[]);
  return <div ref={el=>{host.current=el;props.sceneRef.current=el;}} className="laptop-stage" data-ready={ready} role="figure" aria-label="Interactive three-dimensional MacBook. Type to try your selected switch.">
    <div className="laptop-fallback" aria-hidden={ready}>{props.children}</div>
    {ready&&<><p className="sr-only">{props.text}</p><button type="button" className="laptop-app-control" aria-label="Choose a switch on the MacBook" aria-expanded={props.panelOpen} onClick={props.onTogglePanel}>Open Clackboard panel</button></>}
  </div>;
}
