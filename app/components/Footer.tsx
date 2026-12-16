import { CONTACT_EMAIL } from '../contact';
import { solutions } from '../solutions';
import Brand from './Brand';
import { industries } from './IndustryCards';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-intro">
          <Brand />
          <p className="footer-blurb">AI agents for analytics, social media, website chat and e-commerce, built around the way your business already works.</p>
          <a className="button small" href="/#contact">Book a free demo <span className="arrow-icon" aria-hidden="true" /></a>
        </div>
        <nav className="footer-col" aria-labelledby="footer-solutions">
          <h3 id="footer-solutions">Solutions</h3>
          <ul>
            {solutions.map(({ id, name }) => <li key={id}><a href={`/#demo-${id}`}>{name}</a></li>)}
          </ul>
        </nav>
        <nav className="footer-col" aria-labelledby="footer-industries">
          <h3 id="footer-industries">Industries</h3>
          <ul>
            {industries.map(({ id, name }) => <li key={id}><a href="/#industries">{name}</a></li>)}
          </ul>
        </nav>
        <div className="footer-col">
          <h3>Get in touch</h3>
          <ul>
            <li><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
            <li><a href="tel:+919791135646">India · +91 97911 35646</a></li>
            <li><a href="tel:+12233121415">US · +1 (223) 312-1415</a></li>
            <li><a href="/#process">How it works</a></li>
          </ul>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <p>© {new Date().getFullYear()} XYLO4AI. Independent website redesign.</p>
        <p><a href="https://xylo4ai.com/">Official website</a></p>
      </div>
    </footer>
  );
}
