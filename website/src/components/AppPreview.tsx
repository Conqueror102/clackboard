"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { asset } from "@/content/site";
import { GlassIcon } from "./GlassIcon";

export function AppPreview() {
  const [sounds, setSounds] = useState(true);
  const [detect, setDetect] = useState(true);
  const [volume, setVolume] = useState(70);
  const [locked, setLocked] = useState(false);
  useEffect(() => { if (!locked) return; const id = setTimeout(() => setLocked(false), 4500); return () => clearTimeout(id); }, [locked]);
  return <div className="app-preview">
    <div className="desktop-menubar"><span>Finder&nbsp;&nbsp; File&nbsp;&nbsp; Edit&nbsp;&nbsp; View</span><Image src={asset("/brand.svg")} alt="Clackboard menu bar icon" width={19} height={19} /><span>9:41</span></div>
    <div className="preview-desktop-note"><span>Today, at your own pace.</span><p>A few good words.<br />A little less desk dust.</p></div>
    <div className="app-preview-panel" aria-label="Interactive Clackboard panel preview">
      <div className="preview-brand"><Image src={asset("/brand.svg")} alt="" width={27} height={27} /><span>Clackboard</span><span className="preview-status">{locked ? "Locked" : sounds ? "Sounds on" : "Quiet"}</span></div>
      <div className="preview-setting"><span><GlassIcon name="Keyboard" />Keyboard sounds</span><button className="preview-toggle" type="button" role="switch" aria-label="Preview keyboard sounds" aria-checked={sounds} onClick={() => setSounds(v => !v)} /></div>
      <div className="preview-pack"><span>EG Oreo<small>Switch · 26 switches</small></span><svg viewBox="0 0 20 20" width="16" aria-hidden><path d="m7 4 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg></div>
      <label className="preview-volume"><span>Volume<span>{volume}%</span></span><input type="range" aria-label="Preview volume" min="0" max="100" value={volume} onChange={e => setVolume(Number(e.target.value))} /></label>
      <div className="preview-divider" />
      <h3 className="preview-clean-title"><GlassIcon name="Feather" /> Keyboard cleaning</h3>
      <div className="preview-durations"><span>30 sec</span><span className="selected">1 min</span><span>5 min</span><span>Never</span></div>
      <div className="preview-setting"><span><GlassIcon name="Signal" />Detect cleaning</span><button className="preview-toggle" type="button" role="switch" aria-label="Preview automatic cleaning detection" aria-checked={detect} onClick={() => setDetect(v => !v)} /></div>
      <button className="preview-lock" type="button" onClick={() => setLocked(v => !v)}><GlassIcon name={locked ? "Key" : "Lock"} />{locked ? "Keyboard locked · click to unlock" : "Lock keyboard to clean"}</button>
      <p className="preview-footnote">{locked ? "This preview does not lock your real keyboard." : "Sounds pause while the keyboard is locked."}</p>
    </div>
    <div className="preview-pointer" aria-hidden><svg viewBox="0 0 28 32"><path d="M4 2 24 18 15 19 11 28Z" fill="#f1f3eb" stroke="#14201b" strokeWidth="1.5" /></svg></div>
    <span className="preview-label">Interactive app preview · try the controls</span>
  </div>;
}
