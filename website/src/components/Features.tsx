import { CleaningScene } from "./CleaningScene";
import { GlassIcon } from "./GlassIcon";
import { AppPreview } from "./AppPreview";

export function Features() {
  return <>
    <section id="cleaning" className="feature-section cleaning-section" aria-labelledby="cleaning-title">
      <div className="feature-copy"><p className="eyebrow"><GlassIcon name="Feather" /> The other half of Clackboard</p><h2 id="cleaning-title">A fresh start.<br /><span>For every key.</span></h2><p>Crumbs happen. Lock your keyboard, wipe it down, and pick up exactly where you left off. No accidental shortcuts. No surprise messages.</p>
        <ul className="detail-list"><li><GlassIcon name="Lock" /><div><h3>Lock. Wipe. Carry on.</h3><p>Choose a duration in the panel. Your mouse stays available while the keys take a break.</p></div></li><li><GlassIcon name="Signal" /><div><h3>Let the cleaning find you</h3><p>Turn on Detect cleaning. A sweep across several keys starts the lock countdown.</p></div></li><li><GlassIcon name="Key" /><div><h3>You’re always in control</h3><p>Unlock from the screen, or use your platform’s unlock shortcut.</p></div></li></ul>
      </div><CleaningScene />
    </section>
    <section id="how" className="feature-section app-section" aria-labelledby="app-title">
      <AppPreview /><div className="feature-copy"><p className="eyebrow"><GlassIcon name="Laptop" /> A small place for everything</p><h2 id="app-title">Right there.<br /><span>Out of your way.</span></h2><p>One little icon in your menu bar or system tray. Your favourite switch, the volume you like, and a cleaning break when you need one.</p><p>No big window to keep open. Just a better-feeling everyday keyboard.</p><div className="feature-notes"><span><GlassIcon name="Keyboard" />26 recorded switches</span><span><GlassIcon name="Lock" />Keyboard cleaning lock</span><span><GlassIcon name="EyeClosed" />No typing history stored</span></div><a href="#download" className="text-link">Make room for Clackboard</a></div>
    </section>
  </>;
}
