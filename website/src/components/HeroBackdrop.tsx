"use client";

import { useEffect, useRef } from "react";

// Fine engraved contours on black. A nearby pointer deforms the field and
// catches its edges with light; nothing follows the visitor outside this hero.
export function HeroBackdrop(){
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const el=canvas.current,hero=el?.closest("section");if(!el||!hero)return;
    const ctx=el.getContext("2d");if(!ctx)return;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    let width=0,height=0,frame=0,last=0,visible=true,inside=false;
    let x=0,y=0,targetX=0,targetY=0,light=0;
    const resize=()=>{width=el.clientWidth;height=el.clientHeight;const dpr=Math.min(devicePixelRatio,1.5);el.width=Math.round(width*dpr);el.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);};
    const ro=new ResizeObserver(resize);ro.observe(el);resize();
    const pointer=(event:PointerEvent)=>{const rect=el.getBoundingClientRect();targetX=event.clientX-rect.left;targetY=event.clientY-rect.top;inside=targetY>=0&&targetY<=height;};
    const leave=()=>{inside=false;};
    hero.addEventListener("pointermove",pointer);hero.addEventListener("pointerleave",leave);
    const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;});io.observe(el);
    const draw=(time:number)=>{
      frame=requestAnimationFrame(draw);if(!visible||document.hidden||time-last<32)return;last=time;
      x+=(targetX-x)*0.075;y+=(targetY-y)*0.075;light+=((inside?1:0)-light)*0.075;
      ctx.clearRect(0,0,width,height);
      const spacing=width<600?24:20;
      for(let line=-12;line<Math.ceil(width/spacing)+12;line++){
        const base=line*spacing;
        ctx.beginPath();
        for(let sy=-20;sy<=height+20;sy+=10){
          let sx=base+Math.sin(sy/230+base/320)*52+Math.sin(sy/460-base/260)*34;
          const dx=sx-x,dy=sy-y,distance=Math.sqrt(dx*dx+dy*dy);
          if(!reduced.matches)sx+=Math.exp(-distance*distance/36000)*dx*0.35*light;
          if(sy===-20)ctx.moveTo(sx,sy);else ctx.lineTo(sx,sy);
        }
        const centerDistance=Math.abs(base-width/2)/(width/2);
        const alpha=0.055+Math.min(1,centerDistance)*0.09;
        ctx.strokeStyle=`rgba(145,158,154,${alpha})`;ctx.lineWidth=0.6;ctx.stroke();
        if(inside&&light>0.02){
          const gradient=ctx.createRadialGradient(x,y,0,x,y,170);
          gradient.addColorStop(0,`rgba(157,239,208,${0.65*light})`);gradient.addColorStop(0.45,`rgba(144,196,178,${0.28*light})`);gradient.addColorStop(1,"rgba(100,160,138,0)");
          ctx.strokeStyle=gradient;ctx.lineWidth=0.95;ctx.stroke();
        }
      }
      // Copy remains readable while the outer contours stay visible.
      const shade=ctx.createRadialGradient(width/2,310,40,width/2,310,Math.min(width*0.48,580));
      shade.addColorStop(0,"rgba(0,0,0,0.95)");shade.addColorStop(0.65,"rgba(0,0,0,0.65)");shade.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=shade;ctx.fillRect(0,0,width,height);
    };
    frame=requestAnimationFrame(draw);
    return()=>{cancelAnimationFrame(frame);ro.disconnect();io.disconnect();hero.removeEventListener("pointermove",pointer);hero.removeEventListener("pointerleave",leave);};
  },[]);
  return <div className="hero-contours" aria-hidden><canvas ref={canvas}/></div>;
}
