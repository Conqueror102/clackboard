"use client";

import { KeyboardObjects } from "./KeyboardObjects";

export function FooterKeyboard() {
  return <div className="footer-keyboard-scene"><div className="footer-wordmark" aria-hidden>clackboard</div><p>One last thing. Try typing.</p><KeyboardObjects mode="keyboard" /><div className="footer-keyboard-fade" aria-hidden /></div>;
}
