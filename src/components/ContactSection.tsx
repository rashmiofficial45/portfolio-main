import { Mail, Phone } from "lucide-react";
import CopyContactButton from "@/components/CopyContactButton";
import { emailAddress, profile, socialLinks } from "@/data/profile";

// Copy and dial the compact number while displaying the spaced version for readability.
const [mailbox, domain] = emailAddress.split("@");
const contactMethods = [
  { name: "Email", label: "email address", value: emailAddress, href: `mailto:${emailAddress}`, text: <>{mailbox}@<wbr />{domain}</>, icon: Mail },
  { name: "Phone", label: "phone number", value: profile.phone.value, href: `tel:${profile.phone.value}`, text: profile.phone.display, icon: Phone },
];

export default function ContactSection() {
  return (
    <>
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
    </>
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
