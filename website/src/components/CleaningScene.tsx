"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { asset } from "@/content/site";
import { KeyboardObjects } from "./KeyboardObjects";
import { GlassIcon } from "./GlassIcon";

export function CleaningScene() {
  const [locked, setLocked] = useState(true);
  const [seconds, setSeconds] = useState(59);
  useEffect(() => {
    if (!locked || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setSeconds(s => s > 1 ? s - 1 : 59), 1000);
    return () => clearInterval(timer);
  }, [locked]);
  return <div className="cleaning-scene" data-locked={locked}>
    <div className="clean-monitor">
      <div className="monitor-menu"><span>Clackboard</span><span>9:41</span></div>
      <div className="lock-display"><GlassIcon name={locked ? "Lock" : "Keyboard"} /><span>{locked ? "Keyboard locked" : "Ready to type"}</span><strong>{locked ? `00:${String(seconds).padStart(2, "0")}` : "All yours."}</strong><span className="lock-display-hint">{locked ? "A clean keyboard. An untouched document." : "Your keyboard is listening again."}</span></div>
      <div className="monitor-chin" />
    </div>
    <div className="monitor-stand" aria-hidden />
    <KeyboardObjects mode="keyboard" cleaning />
    <div className="cleaning-hand" aria-hidden><Image src={asset("/hand-cloth.webp")} alt="" width={640} height={661} sizes="(max-width: 640px) 160px, 260px" /></div>
    <button type="button" className="scene-control" onClick={() => { setLocked(v => !v); setSeconds(59); }}><GlassIcon name={locked ? "Key" : "Lock"} />{locked ? "Preview unlocking" : "Lock & clean again"}</button>
    <span className="scene-caption">Cleaning mode preview</span>
  </div>;
}
