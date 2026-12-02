import { ArrowUpRight, Mail, Phone, Radio } from "lucide-react";

export default function ContactSection() {
  return (
    <section id="contact" className="portfolio-section" aria-labelledby="contact-title">
      <div className="section-heading"><h2 id="contact-title">Contact</h2></div>
      <ul className="contact-links">
        <li><a href="mailto:rashmiofficial45@gmail.com"><Mail size={16} aria-hidden="true" /> rashmiofficial45@gmail.com</a></li>
        <li><a href="tel:+916370984679"><Phone size={16} aria-hidden="true" /> +91 63709 84679</a></li>
        <li><a href="https://x.com/RashmiRaPari264"><Radio size={16} aria-hidden="true" /> X <ArrowUpRight size={14} aria-hidden="true" /></a></li>
      </ul>
    </section>
  );
}
