import AINetwork from './components/AINetwork';
import Brand from './components/Brand';
import ContactForm from './components/ContactForm';
import IndustryCards from './components/IndustryCards';
import SiteHeader from './components/SiteHeader';
import SolutionCards from './components/SolutionCards';
import WorkflowDemo from './components/WorkflowDemo';
import { CONTACT_EMAIL } from './contact';

const bookingUrl = 'https://outlook.office.com/bookwithme/user/904fda4813fc4320a31f0afa086f4020%40xyloinc.com/meetingtype/J_ebgTJAk0mhvb5DJolhWQ2?anonymous&ismsaljsauthenabled';

const benefits = [
  { title: 'More sales', description: 'Help visitors find the right product or service and qualify incoming leads.' },
  { title: 'Less manual work', description: 'Automate repetitive tasks so your team has time for work that needs their judgment.' },
  { title: 'Room to grow', description: 'Handle more routine questions and requests as demand grows.' },
  { title: 'Clearer decisions', description: 'Ask questions about your data and explore the trends behind the numbers.' },
];

export default function Home() {
  return (
    <div id="top">
      <a className="skip" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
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

        <section className="wrap section contact-section" id="contact" aria-labelledby="contact-heading">
          <div className="contact">
            <div>
              <div className="contact-copy">
                <p className="eyebrow">Get in touch</p>
                <h2 id="contact-heading">What could AI do for your business?</h2>
                <p>Bring one workflow you’d like to improve. The XYLO4AI team can help you explore where to start.</p>
                <a className="button" href={bookingUrl}>
                  Book a free demo <span className="arrow-icon" aria-hidden="true" />
                </a>
              </div>
              <address className="contact-details">
                <h3>Contact XYLO4AI</h3>
                <a href={`mailto:${CONTACT_EMAIL}`}>
                  <span>Email</span>
                  {CONTACT_EMAIL}
                </a>
                <a href="tel:+919791135646">
                  <span>India</span>
                  +91 97911 35646
                </a>
                <a href="tel:+12233121415">
                  <span>United States</span>
                  +1 (223) 312-1415
                </a>
              </address>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="wrap footer">
        <div className="footer-brand">
          <Brand />
          <p>Independent website redesign for XYLO4AI</p>
        </div>
        <nav aria-label="Footer navigation">
          <a href="#solutions">Solutions</a>
          <a href="#demo">Demo</a>
          <a href="#industries">Industries</a>
          <a href="https://xylo4ai.com/">Official website</a>
        </nav>
        <a className="back-to-top" href="#top">Back to top <span className="arrow-icon" aria-hidden="true" /></a>
      </footer>
    </div>
  );
}
