import AINetwork from './components/AINetwork';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import IndustryCards from './components/IndustryCards';
import SolutionCards from './components/SolutionCards';
import WorkflowDemo from './components/WorkflowDemo';

const benefits = [
  { title: 'More sales', description: 'Help visitors find the right product or service and qualify incoming leads.' },
  { title: 'Less manual work', description: 'Automate repetitive tasks so your team has time for work that needs their judgment.' },
  { title: 'Room to grow', description: 'Handle more routine questions and requests as demand grows.' },
  { title: 'Clearer decisions', description: 'Ask questions about your data and explore the trends behind the numbers.' },
];

export default function Home() {
  return (
    <>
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
        </div>
        <AINetwork />
      </section>

      <section className="band" id="benefits" aria-label="Business benefits">
        <div className="wrap benefit-grid">
          {benefits.map(({ title, description }) => (
            <article key={title}>
              <h2>{title}</h2>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <AboutSection />

      <section className="wrap section" id="solutions" aria-labelledby="solutions-heading">
        <div className="section-head">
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
        <div className="section-head">
          <div>
            <p className="eyebrow">Industry use cases</p>
            <h2 id="industries-heading">AI for every workflow.</h2>
          </div>
          <p>See where AI can help, from answering shoppers’ questions to streamlining inventory and reporting.</p>
        </div>
        <IndustryCards />
      </section>

      <ContactSection />
    </>
  );
}
