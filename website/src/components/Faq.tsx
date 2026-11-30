import { links } from "@/content/site";

const questions = [
  ["What does Clackboard actually do?", "Two things: it plays recorded mechanical keyboard sounds as you type, and locks your keyboard so you can clean it without typing into an open app. Both live in the same menu bar or tray panel."],
  ["Can I try the sounds before installing?", "Yes. Pick one of the eight keycaps above, then type on the laptop demo. The app includes 26 switches, and you can import Mechvibes packs of your own."],
  ["Does it save what I type?", "No typing history is recorded or uploaded. The app uses key positions to trigger sounds and detect a cleaning motion."],
  ["How do I unlock my keyboard?", "Wait for your chosen timer, use the unlock control on screen, or use the unlock shortcut shown in the app. Your mouse keeps working while the keys are locked."],
  ["Does it work on my computer?", "Clackboard is available for macOS, Windows and Linux. macOS requires Input Monitoring permission; Linux requires access to keyboard input devices. The install guide covers setup for each system."],
  ["Is it free?", "Yes. The app is free and open source. The code is MIT licensed; individual sound packs retain their own licenses. The source and full credits are on GitHub."],
];
export function Faq() {
  return <section id="faq" className="new-faq" aria-labelledby="faq-title"><div><p className="eyebrow">A few good questions</p><h2 id="faq-title">Before you settle in.</h2><p>Need a hand? <a href={links.installGuide}>Read the install guide.</a></p></div><div className="faq-list">{questions.map(([q, a]) => <details key={q}><summary>{q}<span aria-hidden>+</span></summary><p>{a}</p></details>)}</div></section>;
}
