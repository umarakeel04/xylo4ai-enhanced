import AINetwork from './components/AINetwork';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import IndustryCards from './components/IndustryCards';
import ProcessSection from './components/ProcessSection';
import Stats from './components/Stats';
import SolutionCards from './components/SolutionCards';
import WorkflowDemo from './components/WorkflowDemo';

export default function Home() {
  return (
    <>
      <div className="hero-stage">
      <div className="hero-bg" aria-hidden="true" />
      <section className="wrap hero" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <p className="eyebrow"><span className="dot" aria-hidden="true" /> AI agents for business</p>
          <h1 id="hero-heading">Put AI to work <em>for your business.</em></h1>
          <p className="intro">
            Get answers from your data, keep content moving, and help customers find what they need.
          </p>
          <div className="actions">
            <a className="button" href="#solutions">
              Explore solutions <span className="arrow-icon" aria-hidden="true" />
            </a>
            <a className="button secondary" href="#demo">
              <span className="play-icon" aria-hidden="true" /> Try the interactive demo
            </a>
          </div>
          <Stats
            items={[
              { value: 4, label: 'AI agents to try' },
              { value: 6, label: 'Industry use cases' },
              { value: 1, label: 'Workflow to start' },
            ]}
          />
        </div>
        <AINetwork />
      </section>
      <a className="scroll-cue" href="#about" aria-label="Scroll to the next section">
        <span aria-hidden="true" />
      </a>
      </div>

      <AboutSection />

      <section className="wrap section" id="solutions" aria-labelledby="solutions-heading">
        <div className="section-head" data-reveal>
          <div>
            <p className="eyebrow">AI solutions</p>
            <h2 id="solutions-heading">Meet your AI team.</h2>
          </div>
          <p>Explore four AI agents for business analytics, social media, website chat, and e-commerce.</p>
        </div>
        <SolutionCards />
      </section>

      <WorkflowDemo />

      <section className="wrap section" id="industries" aria-labelledby="industries-heading">
        <div className="section-head" data-reveal>
          <div>
            <p className="eyebrow">Industry use cases</p>
            <h2 id="industries-heading">AI for every workflow.</h2>
          </div>
          <p>See where AI can help, from answering shoppers’ questions to streamlining inventory and reporting.</p>
        </div>
        <IndustryCards />
      </section>

      <ProcessSection />

      <ContactSection />
    </>
  );
}
