"use client";

import { useEffect, useRef, useState } from "react";
import type * as Three from "three";

export type CapChoice = { id: string; label: string; color: string; legend: string; mechanism?: string };
type Props = { mode: "floating" | "gallery" | "keyboard"; choices?: CapChoice[]; active?: string; onChoose?: (id: string) => void; className?: string; cleaning?: boolean };

// One WebGL context per composition. Geometry is sculpted with rounded shoulders,
// tapered walls and a shallow dish, rather than a textured cube.
export function KeyboardObjects({ mode, choices = [], active, onChoose, className = "", cleaning = false }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const current = useRef({ active, onChoose, choices });
  current.current = { active, onChoose, choices };
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const start = async () => {
      const [T, { RoundedBoxGeometry }, { RoomEnvironment }] = await Promise.all([
        import("three"), import("three/examples/jsm/geometries/RoundedBoxGeometry.js"), import("three/examples/jsm/environments/RoomEnvironment.js"),
      ]);
      if (cancelled) return;
      let renderer: Three.WebGLRenderer;
      try { renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" }); }
      catch { return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = T.SRGBColorSpace;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.92;
      renderer.domElement.setAttribute("aria-hidden", "true");
      container.prepend(renderer.domElement);
      const scene = new T.Scene();
      const camera = new T.OrthographicCamera(-8, 8, 4, -4, 0.1, 100);
      camera.position.set(0, 8, 11);
      camera.lookAt(0, 0, 0);
      const pmrem = new T.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      const env = pmrem.fromScene(room, 0.04);
      scene.environment = env.texture;
      room.dispose();
      pmrem.dispose();
      const light = new T.DirectionalLight(0xffffff, 2.1);
      light.position.set(-4, 8, 5); scene.add(light);
      const mintLight = new T.DirectionalLight(0x7aefc6, 0.65);
      mintLight.position.set(5, 3, -4); scene.add(mintLight);
      scene.add(new T.AmbientLight(0xffffff, 0.45));
      const root = new T.Group(); scene.add(root);
      const resources: { dispose(): void }[] = [env];
      const mat = (color: string, metalness = 0.03) => {
        const m = new T.MeshPhysicalMaterial({ color, roughness: 0.36, metalness, clearcoat: 0.12, clearcoatRoughness: 0.4, envMapIntensity: 0.75 });
        resources.push(m); return m;
      };
      const capGeometry = () => {
        const positions: number[] = [], indices: number[] = [];
        const rings = [[0.98, 0], [1.01, 0.08], [0.99, 0.16], [0.88, 0.55], [0.82, 0.60], [0.69, 0.56], [0.38, 0.51], [0.001, 0.50]];
        const n = 64;
        rings.forEach(([s, y]) => {
          for (let i = 0; i < n; i++) {
            const a = i / n * Math.PI * 2, co = Math.cos(a), si = Math.sin(a);
            positions.push(Math.sign(co) * Math.pow(Math.abs(co), 0.28) * s / 2, y, Math.sign(si) * Math.pow(Math.abs(si), 0.28) * s / 2);
          }
        });
        for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < n; i++) {
          const a = r * n + i, b = r * n + (i + 1) % n, c = a + n, d = b + n;
          indices.push(a, c, b, b, c, d);
        }
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
        g.setIndex(indices); g.computeVertexNormals(); resources.push(g); return g;
      };
      const geometry = capGeometry();
      const caps: { group: Three.Group; mesh?: Three.Mesh; id: string; base: number; index: number }[] = [];
      const colors = { ivory: "#d7d9cf", dark: "#353e3e", mint: "#7dd7b6" };
      const materials = new Map<string, Three.MeshPhysicalMaterial>();
      const getMat = (color: string) => { if (!materials.has(color)) materials.set(color, mat(color)); return materials.get(color)!; };
      const legends = new Map<string, Three.MeshBasicMaterial>();
      const addCap = (label: string, code: string, color: string, x: number, z: number, w = 1, index = 0) => {
        const group = new T.Group(); group.position.set(x, 0, z); root.add(group);
        const mesh = new T.Mesh(geometry, getMat(color)); mesh.scale.x = w; group.add(mesh); mesh.userData.code = code;
        const isDark = color === colors.dark || color === "#4a5654";
        const cacheKey = label + isDark;
        if (!legends.has(cacheKey)) {
          const canvas = document.createElement("canvas"); canvas.width = canvas.height = 128;
          const ctx = canvas.getContext("2d")!;
          ctx.fillStyle = isDark ? "#d6e1d9" : "#25342e";
          ctx.font = `${label.length > 3 ? 23 : 34}px Arial`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(label, 64, 64);
          const texture = new T.CanvasTexture(canvas); texture.colorSpace = T.SRGBColorSpace;
          const material = new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
          resources.push(texture, material); legends.set(cacheKey, material);
        }
        const plane = new T.PlaneGeometry(0.65, 0.65); resources.push(plane);
        const legend = new T.Mesh(plane, legends.get(cacheKey));
        legend.rotation.x = -Math.PI / 2; legend.position.set(0, 0.565, -0.035); group.add(legend);
        caps.push({ group, mesh, id: code, base: 0, index }); return group;
      };
      const mechanisms: { id: string; animate: (travel: number, reveal: number) => void; travel: number; reveal: number }[] = [];
      const isBoard = mode === "keyboard";
      if (mode === "floating") {
        const a = addCap("esc", "Escape", colors.ivory, -5.1, 0, 1, 0); a.scale.setScalar(1.25); a.rotation.set(0.1, -0.4, -0.2);
        const b = addCap("C", "KeyC", colors.mint, 5.3, -0.4, 1, 1); b.scale.setScalar(1.15); b.rotation.set(0.2, 0.5, 0.25);
        const c = addCap("⌘", "MetaLeft", colors.dark, 4.3, 2.7, 1, 2); c.scale.setScalar(0.8); c.rotation.set(0.1, -0.5, 0.15);
      } else if (mode === "gallery") {
        const { createSwitchModel } = await import("../lib/switch-models");
        if (cancelled) { resources.forEach(r => r.dispose()); renderer.dispose(); renderer.domElement.remove(); return; }
        current.current.choices.forEach((choice, i) => {
          const model = createSwitchModel(choice.id);
          root.add(model.group);
          caps.push({ group: model.group, id: choice.id, base: 0, index: i });
          mechanisms.push({ id: choice.id, animate: model.animate, travel: 0, reveal: 0 });
          resources.push({ dispose: model.dispose });
        });
      } else {
        const rows: [string, string, number?][][] = [
          [["esc", "Escape"], ..."1234567890".split("").map((s): [string,string] => [s, `Digit${s}`]), ["−","Minus"],["=","Equal"],["delete","Backspace",1.8]],
          [["tab","Tab",1.5], ..."QWERTYUIOP".split("").map((s):[string,string] => [s,`Key${s}`]),["[","BracketLeft"],["]","BracketRight"],["\\","Backslash",1.3]],
          [["caps","CapsLock",1.8],..."ASDFGHJKL".split("").map((s):[string,string] => [s,`Key${s}`]),[";","Semicolon"],["'","Quote"],["enter","Enter",2]],
          [["shift","ShiftLeft",2.3],..."ZXCVBNM".split("").map((s):[string,string] => [s,`Key${s}`]),[",","Comma"],[".","Period"],["/","Slash"],["shift","ShiftRight",2.5]],
          [["ctrl","ControlLeft",1.3],["⌘","MetaLeft",1.3],["alt","AltLeft",1.3],["","Space",6.1],["alt","AltRight",1.3],["←","ArrowLeft"],["↑","ArrowUp"],["↓","ArrowDown"],["→","ArrowRight"]],
        ];
        rows.forEach((row, r) => {
          const total = row.reduce((n, k) => n + (k[2] ?? 1) + 0.12, 0); let x = -total / 2;
          row.forEach(([label, code, width = 1], c) => {
            addCap(label, code, code === "Escape" || code === "Enter" ? colors.mint : (c === 0 || width > 1.5) ? colors.dark : colors.ivory, x + width / 2, r * 1.15 - 2.3, width, r * 15 + c);
            x += width + 0.12;
          });
        });
        const bodyGeometry = new RoundedBoxGeometry(17.15, 0.5, 6.15, 4, 0.18); resources.push(bodyGeometry);
        const body = new T.Mesh(bodyGeometry, mat("#57625e", 0.72)); body.position.set(0, -0.25, 0); root.add(body);
        const plateGeometry = new RoundedBoxGeometry(16.87, 0.12, 5.88, 3, 0.12); resources.push(plateGeometry);
        const plate = new T.Mesh(plateGeometry, mat("#131d1a", 0.25)); plate.position.y = 0.03; root.add(plate);
        root.rotation.y = cleaning ? -0.12 : -0.04;
      }
      let visible = true, pointerX = 0, pointerY = 0;
      let hoveredId: string | null = null, pointerPressedId: string | null = null;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      const pressed = new Set<string>();
      const down = (e: KeyboardEvent) => { if (!(e.target instanceof HTMLElement) || !e.target.closest("input,textarea,select,[contenteditable=true]")) pressed.add(e.code); };
      const up = (e: KeyboardEvent) => pressed.delete(e.code);
      const blur = () => pressed.clear();
      const move = (e: PointerEvent) => { const r = container.getBoundingClientRect(); pointerX = (e.clientX - r.left) / r.width - 0.5; pointerY = (e.clientY - r.top) / r.height - 0.5; hoveredId = e.target instanceof HTMLElement ? e.target.closest<HTMLButtonElement>("[data-switch-id]")?.dataset.switchId ?? null : null; };
      const leave = () => { pointerX = pointerY = 0; hoveredId = null; pointerPressedId = null; };
      const pointerDown = (e: PointerEvent) => { pointerPressedId = e.target instanceof HTMLElement ? e.target.closest<HTMLButtonElement>("[data-switch-id]")?.dataset.switchId ?? null : null; };
      const pointerUp = () => { pointerPressedId = null; };
      container.addEventListener("pointermove", move); container.addEventListener("pointerleave", leave);
      if (mode === "gallery") { container.addEventListener("pointerdown", pointerDown); window.addEventListener("pointerup", pointerUp); window.addEventListener("pointercancel", pointerUp); }
      if (isBoard && !cleaning) { window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", blur); }
      const resize = () => {
        const w = container.clientWidth, h = container.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h);
        const width = mode === "floating" ? 15 : isBoard ? (w < 600 ? 19 : 18.5) : w < 600 ? 5.4 : 11;
        const height = width * h / w;
        camera.left = -width / 2; camera.right = width / 2; camera.top = height / 2; camera.bottom = -height / 2; camera.updateProjectionMatrix();
        if (mode === "gallery") caps.forEach((cap, i) => {
          const columns = w < 600 ? 2 : 4;
          const rows = Math.ceil(caps.length / columns);
          cap.group.position.x = (i % columns - (columns - 1) / 2) * 2.7;
          cap.group.position.z = (Math.floor(i / columns) - (rows - 1) / 2) * 5.4;
        });
        if (mode === "floating") caps.forEach((cap, i) => {
          cap.group.visible = w >= 1000 || i < 2;
          cap.group.scale.setScalar(w < 1000 ? 0.85 : [1.25, 1.15, 0.8][i]);
          cap.group.position.x = w < 1000 ? (i === 0 ? -5.9 : 5.9) : [-5.1, 5.3, 4.3][i];
        });
      };
      const ro = new ResizeObserver(resize); ro.observe(container); resize();
      const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); io.observe(container);
      let last = 0;
      renderer.setAnimationLoop((now) => {
        if (!visible || document.hidden || now - last < 32) return; last = now;
        const t = now / 1000;
        caps.forEach((cap) => {
          if (mode === "floating") {
            cap.group.position.y = reduced.matches ? 0 : Math.sin(t * 0.65 + cap.index * 2) * 0.25;
            if (!reduced.matches) cap.group.rotation.y += 0.002;
          } else if (mode === "gallery") {
            const selected = current.current.active === cap.id;
            const hovering = hoveredId === cap.id;
            const target = 0.24 + (hovering ? 0.10 : selected ? 0.04 : 0);
            cap.group.position.y += (target - cap.group.position.y) * 0.16;
            const turn = -0.45 + (hovering && !reduced.matches ? pointerX * 0.9 : 0);
            cap.group.rotation.y += (turn - cap.group.rotation.y) * 0.12;
            const mechanism = mechanisms[cap.index];
            const travel = pointerPressedId === cap.id ? 1 : selected ? 0.12 : 0;
            mechanism.travel += (travel - mechanism.travel) * 0.28;
            mechanism.reveal += ((hovering ? 1 : 0) - mechanism.reveal) * 0.10;
            mechanism.animate(mechanism.travel, mechanism.reveal);
          } else {
            const target = pressed.has(cap.id) ? -0.19 : 0;
            cap.group.position.y += (target - cap.group.position.y) * 0.35;
          }
        });
        if (!isBoard && !reduced.matches) { root.rotation.z += (-pointerX * 0.04 - root.rotation.z) * 0.04; root.rotation.x += (pointerY * 0.07 - root.rotation.x) * 0.04; }
        renderer.render(scene, camera);
      });
      setReady(true);
      dispose = () => {
        renderer.setAnimationLoop(null); ro.disconnect(); io.disconnect();
        container.removeEventListener("pointermove", move); container.removeEventListener("pointerleave", leave);
        container.removeEventListener("pointerdown", pointerDown); window.removeEventListener("pointerup", pointerUp); window.removeEventListener("pointercancel", pointerUp);
        window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", blur);
        resources.forEach(r => r.dispose()); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
      };
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { observer.disconnect(); void start().catch(() => {}); }
    }, { rootMargin: "300px" }); observer.observe(container);
    return () => { cancelled = true; observer.disconnect(); dispose?.(); };
  }, [mode, cleaning]);

  return <div ref={host} className={`keyboard-objects objects-${mode} ${className}`} data-ready={ready}>
    {!ready && mode === "keyboard" && <div className="board-fallback" aria-hidden>{"QWERTYUIOPASDFGHJKLZXCVBNM".split("").map((k, i) => <span key={i}>{k}</span>)}</div>}
    {mode === "gallery" && <div className="cap-controls" role="group" aria-label="Choose a switch sound">
      {choices.map(choice => <button type="button" key={choice.id} aria-pressed={choice.id === active} aria-label={choice.label} data-switch-id={choice.id} onClick={() => onChoose?.(choice.id)} className="cap-choice">
        {!ready && <span className="cap-fallback" style={{ background: choice.color }} aria-hidden>{choice.legend}</span>}
        <span className="switch-caption"><span className="cap-label">{choice.label}</span><span className="cap-mechanism">{choice.mechanism}</span></span>
      </button>)}
    </div>}
  </div>;
}
