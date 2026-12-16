const steps = [
  {
    title: 'Pick one workflow',
    text: 'Start small: answering customer questions, reporting on sales, planning content or anything else that eats your team’s time.',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r=".8" fill="currentColor" />
      </svg>
    ),
  },
  {
    title: 'Test-drive an agent',
    text: 'Open the interactive demo, choose the agent that fits and ask it questions using example prompts and sample business data.',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 5h16v11H9l-5 4z" /><path d="M8 10h8M8 13h5" />
      </svg>
    ),
  },
  {
    title: 'Talk it through',
    text: 'Book a free demo or send a note. The XYLO4AI team can help you explore where AI could fit and where to begin.',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4" y="5" width="16" height="15" rx="2.5" /><path d="M4 10h16M9 3v4M15 3v4M9 15l2 2 4-4" />
      </svg>
    ),
  },
];

export default function ProcessSection() {
  return (
    <section className="wrap section" id="process" aria-labelledby="process-heading">
      <div className="section-head" data-reveal>
        <div>
          <p className="eyebrow">How it works</p>
          <h2 id="process-heading">Start with one workflow.</h2>
        </div>
        <p>A simple path from curiosity to a conversation, with no jargon in between.</p>
      </div>
      <ol className="steps">
        {steps.map(({ title, text, icon }, i) => (
          <li key={title} data-reveal data-spotlight data-reveal-delay={i * 110}>
            <div className="step-top">
              <span className="step-num">Step {String(i + 1).padStart(2, '0')}</span>
              <span className="step-icon">{icon}</span>
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
      <div className="steps-cta" data-reveal>
        <a className="button" href="#demo">Try the interactive demo <span className="arrow-icon" aria-hidden="true" /></a>
        <a className="button secondary" href="#contact">Talk to the team</a>
      </div>
    </section>
  );
}
