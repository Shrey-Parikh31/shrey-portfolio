import { useEffect, useRef } from "react";
import { drawCover, paintArt, PRINT } from "./bookCovers";

/** Ink that gives under the pointer. Draws a book cover, or any picture passed as `image`. */
export default function InkSurface({universe, image, label, width=512, height=704}) {
  const ref=useRef(null);
  useEffect(()=>{
    const canvas=ref.current, ctx=canvas.getContext("2d");
    if(!ctx)return;
    let source,frame=0,force=0,x=0,y=0,speed=0,last=0,alive=true;
    let progress=0, goal=0, previous=0, over=false, rush=0, clock=0;
    let directionX=1, directionY=0;
    const enabled=matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
    const motion=matchMedia("(prefers-reduced-motion:no-preference)");
    function paint(){
      if(!alive)return;
      if(!image)source=drawCover(universe);
      if(source)ctx.drawImage(source,0,0);
    }
    function hover(e){
      if(!universe || !source || !enabled.matches)return;
      goal=Number(e.type==="pointerenter" || e.type==="focus"); if(!goal)over=false;
      if(!frame)frame=requestAnimationFrame(ripple);
    }
    function ripple(now){
      if (universe && (progress || goal)) {
        const gap=Math.min(45,now-previous);
        progress+=Math.sign(goal-progress)*Math.min(gap/560,Math.abs(progress-goal));
        rush+=(Math.min(1,force/16)-rush)*Math.min(1,gap*.007); clock+=gap/1000;
        paintArt(source,universe,{p:progress,v:rush,t:clock,x:over?(x-PRINT.x)/PRINT.w*PRINT.across:null,y:over?(y-PRINT.y)/PRINT.h*PRINT.down:null});
      }
      previous=now;
      ctx.drawImage(source,0,0);
      const radius=image?190:63;
      const upper=image?0:286,lower=image?canvas.height:521;
      const left=Math.max(image?0:39,x-radius),right=Math.min(image?canvas.width:474,x+radius);
      if(right>left){
        ctx.save();ctx.beginPath();ctx.rect(left,upper,right-left,lower-upper);ctx.clip();
        for(let sy=Math.max(upper,Math.floor(y-radius));sy<Math.min(lower,y+radius);sy+=2){
          const dy=(sy-y)/radius, width=Math.sqrt(Math.max(0,1-dy*dy))*radius;
          const sx=Math.max(left,x-width),sw=Math.min(right,x+width)-sx;
          if(sw<1)continue;
          const shift=(.75+.25*Math.sin(dy*4+(now-last)*.009))*(1-dy*dy)*force;
          ctx.drawImage(source,sx,sy,sw,2,sx+shift*directionX,sy+shift*directionY,sw,2);
        }
        ctx.restore();
      }
      force*=.90;
      if((force>.13 || progress!==goal || (goal && universe.id==="top-speed")) && motion.matches)frame=requestAnimationFrame(ripple);
      else{ctx.drawImage(source,0,0);frame=0;}
    }
    function move(e){
      if(!source || !motion.matches || e.pointerType==="touch")return;
      const box=canvas.getBoundingClientRect(),now=performance.now();
      const nx=(e.clientX-box.left)*canvas.width/box.width,ny=(e.clientY-box.top)*canvas.height/box.height;
      const dx=nx-x, dy=ny-y, distance=Math.hypot(dx,dy);
      speed=now-last<120?distance/Math.max(6,now-last):0;
      if(speed>.02){directionX=dx/distance;directionY=dy/distance;}
      x=nx;y=ny;last=now;over=true;force=Math.min(image?46:21,4+speed*(image?5:3));
      if(!frame)frame=requestAnimationFrame(ripple);
    }
    if(image){const picture=new Image();picture.onload=()=>{source=picture;paint();};picture.src=image;}
    else{paint();document.fonts.ready.then(paint);}
    const finger=(e)=>move(e.touches[0]);
    canvas.addEventListener("pointermove",move);
    canvas.addEventListener("touchmove",finger,{passive:true});
    const flat=canvas.closest("[data-flat]");
    const triggers=["pointerenter","pointerleave","focus","blur"];
    triggers.forEach(t=>flat?.addEventListener(t,hover));
    return ()=>{triggers.forEach(t=>flat?.removeEventListener(t,hover));alive=false;cancelAnimationFrame(frame);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("touchmove",finger);};
  },[universe,image]);
  return <canvas ref={ref} width={width} height={height} className={image?"ink-picture":undefined} {...(label?{role:"img","aria-label":label}:{"aria-hidden":true})}/>;
}
