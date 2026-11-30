import { DownloadButtons } from "./DownloadButtons";
import { DownloadCount } from "./DownloadCount";
import { KeyboardObjects } from "./KeyboardObjects";
import { KeyboardScene } from "./KeyboardScene";
import { HeroBackdrop } from "./HeroBackdrop";
import { GlassIcon } from "./GlassIcon";

export function Hero() {
  return <section id="top" className="new-hero">
    <HeroBackdrop />
    <KeyboardObjects mode="floating" />
    <div className="hero-copy">
      <p className="eyebrow hero-rise">A little care for your keyboard</p>
      <h1 className="hero-rise">Good to type on.<br /><span>Easy to care for.</span></h1>
      <p className="hero-description hero-rise">Give every keystroke a sound you love.<br className="hidden sm:block" /> Then lock your keys and give them a proper clean.</p>
      <div className="hero-actions hero-rise"><DownloadButtons /><a href="#cleaning" className="quiet-link">Meet the cleaning lock</a></div>
      <p className="hero-meta"><span>Free & open source</span><span>macOS, Windows, Linux</span></p>
      <p className="hero-count"><DownloadCount /></p>
    </div>
    <div className="demo-intro"><span><GlassIcon name="Keyboard" /> Sounds for your everyday keyboard</span><span>Pick a switch. Then type.</span></div>
    <div className="hero-demo"><KeyboardScene /></div>
  </section>;
}
