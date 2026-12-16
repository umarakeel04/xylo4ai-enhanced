import { CONTACT_EMAIL } from '../contact';
import ContactForm from './ContactForm';
import Scene3D from './Scene3D';

const bookingUrl = 'https://outlook.office.com/bookwithme/user/904fda4813fc4320a31f0afa086f4020%40xyloinc.com/meetingtype/J_ebgTJAk0mhvb5DJolhWQ2?anonymous&ismsaljsauthenabled';

export default function ContactSection() {
  return (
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
          <div className="contact-globe" aria-hidden="true">
            <Scene3D scene="globe" accent="#c8f47a" />
            <span className="contact-globe-hint">Drag to spin the globe</span>
          </div>
        </div>
        <div className="contact-side">
          <ContactForm />
          <div className="contact-details">
            <h3>Contact XYLO4AI</h3>
            <address>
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
        </div>
      </div>
    </section>
  );
}
