import { CONTACT_EMAIL } from '../contact';
import ContactForm from './ContactForm';

const bookingUrl = 'https://outlook.office.com/bookwithme/user/904fda4813fc4320a31f0afa086f4020%40xyloinc.com/meetingtype/J_ebgTJAk0mhvb5DJolhWQ2?anonymous&ismsaljsauthenabled';

export default function ContactSection({ standalone = false }: { standalone?: boolean }) {
  const Heading = standalone ? 'h1' : 'h2';
  const DetailsHeading = standalone ? 'h2' : 'h3';

  return (
    <section className={standalone ? 'wrap section' : 'wrap section contact-section'} id="contact" aria-labelledby="contact-heading">
      <div className="contact">
        <div>
          <div className="contact-copy">
            {!standalone && <p className="eyebrow">Get in touch</p>}
            <Heading id="contact-heading">{standalone ? 'Contact Us' : 'What could AI do for your business?'}</Heading>
            <p>Bring one workflow you’d like to improve. The XYLO4AI team can help you explore where to start.</p>
            <a className="button" href={bookingUrl}>
              Book a free demo <span className="arrow-icon" aria-hidden="true" />
            </a>
          </div>
          <div className="contact-details">
            <DetailsHeading>Contact XYLO4AI</DetailsHeading>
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
        <ContactForm heading={DetailsHeading} />
      </div>
    </section>
  );
}
