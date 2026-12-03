import { ArrowUpRight, BrainCircuit, CalendarDays, HeartPulse, Sparkles } from "lucide-react";

const metrics = [
  { label: "Training readiness", value: "82", note: "+6 since yesterday", tone: "mint" },
  { label: "Acute load", value: "438", note: "Balanced range", tone: "blue" },
  { label: "Recovery", value: "Good", note: "HRV is stable", tone: "lilac" },
];

export default function Home() {
  return (
    <main className="shell">
      <nav aria-label="Primary navigation"><a className="brand" href="#top">RUNLYTICS<span>AI</span></a><div className="nav-links"><a href="#insight">Today</a><a href="#training">Training</a><a href="#goals">Goals</a></div><button className="avatar" aria-label="Open profile">T</button></nav>
      <section id="top" className="hero">
        <div><p className="eyebrow"><Sparkles size={15}/> YOUR RUN, EXPLAINED</p><h1>Train with<br/><em>clarity.</em></h1><p className="lede">A calmer way to understand your body, your training, and what comes next.</p><button className="primary">See today&apos;s plan <ArrowUpRight size={17}/></button></div>
        <div className="orb" aria-hidden="true"><div className="orbit one"/><div className="orbit two"/><div className="pulse"><HeartPulse size={29}/></div></div>
      </section>
      <section className="metrics" aria-label="Today’s running metrics">{metrics.map((metric) => <article className="metric" key={metric.label}><p>{metric.label}</p><strong>{metric.value}</strong><span className={metric.tone}>{metric.note}</span></article>)}</section>
      <section id="insight" className="grid">
        <article className="coach"><div className="card-title"><span className="icon"><BrainCircuit size={19}/></span><div><p>AI COACH</p><h2>Your next best move</h2></div></div><p className="coach-copy">Your last three runs were progressively stronger while effort stayed controlled. A relaxed aerobic run today will protect that momentum.</p><div className="recommendation"><div><small>RECOMMENDED</small><b>45 min easy run</b><span>Keep effort conversational</span></div><ArrowUpRight size={20}/></div></article>
        <article id="training" className="training"><div className="card-title"><span className="icon"><CalendarDays size={19}/></span><div><p>THIS WEEK</p><h2>Rhythm, not pressure</h2></div></div><div className="bars" aria-label="Weekly training volume: Monday 7, Tuesday 0, Wednesday 10, Thursday 6, Friday 0, Saturday 14, Sunday planned"><i style={{height:"45%"}}/><i style={{height:"12%"}}/><i style={{height:"68%"}}/><i style={{height:"42%"}}/><i style={{height:"12%"}}/><i style={{height:"93%"}}/><i className="planned" style={{height:"58%"}}/></div><div className="days"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div></article>
      </section>
    </main>
  );
}
