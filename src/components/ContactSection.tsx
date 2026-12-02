import { Mail, Phone } from "lucide-react";
import CopyContactButton from "@/components/CopyContactButton";
import { emailAddress } from "@/data/profile";

const phoneNumber = "+916370984679";

const contactMethods = [
  { name: "Email", label: "email address", value: emailAddress, href: `mailto:${emailAddress}`, text: emailAddress, icon: Mail },
  { name: "Phone", label: "phone number", value: phoneNumber, href: `tel:${phoneNumber}`, text: "+91 63709 84679", icon: Phone },
];

const socialLinks = [
  { name: "X", icon: "x", href: "https://x.com/RashmiRaPari264" },
  { name: "GitHub", icon: "github", href: "https://github.com/rashmiofficial45" },
  { name: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/in/rashmi-ranjan-parija/" },
];

export default function ContactSection() {
  return (
    <section id="contact" className="portfolio-section" aria-labelledby="contact-title">
      <div className="section-heading"><h2 id="contact-title">Contact</h2></div>
      <ul className="contact-links">
        {contactMethods.map(({ name, label, value, href, text, icon: Icon }) => (
          <li className="contact-method" key={name}>
            <a className="contact-method-link" href={href}>
              <Icon size={17} aria-hidden="true" />
              <span className="contact-method-text">
                <span className="contact-method-name">{name}</span>
                <span className="contact-method-value">{text}</span>
              </span>
            </a>
            <CopyContactButton label={label} value={value} />
          </li>
        ))}
      </ul>
      <FollowMe />
    </section>
  );
}

function FollowMe() {
  return (
    <section className="follow-row" aria-labelledby="follow-title">
      <h3 className="follow-label" id="follow-title">Follow me <span aria-hidden="true" /></h3>
      <ul className="follow-links">
        {socialLinks.map(({ name, icon, href }) => (
          <li key={name}>
            <a href={href} target="_blank" rel="noopener" aria-label={name} className={`follow-link-${icon}`}>
              <span className="follow-icon" aria-hidden="true" style={{ maskImage: `url(/stack-icons/${icon}.svg)` }} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
