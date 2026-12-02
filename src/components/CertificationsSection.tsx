import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

type Certification = {
  title: string;
  issuer: string;
  href: string;
  artwork: string;
  issuedOn?: string;
};

const cloudCertifications: Certification[] = [
  {
    title: "AWS Certified Machine Learning Engineer - Associate",
    issuer: "Amazon Web Services",
    issuedOn: "2026-06-23",
    href: "https://cp.certmetrics.com/amazon/en/public/verify/credential/4572e66ad8c049e4818d54cc57c34d3b",
    artwork: "aws-machine-learning-engineer",
  },
  {
    title: "Associate Cloud Engineer Certification",
    issuer: "Google Cloud",
    href: "https://www.credly.com/badges/6c4b4941-14c7-452b-b150-4b951ed73813/public_url",
    artwork: "google-associate-cloud-engineer",
  },
  {
    title: "Certified Partner Specialist Gemini Enterprise Agent Development",
    issuer: "Google Cloud",
    href: "https://www.credly.com/badges/7a9c7f31-8517-47cf-bb22-4debc794b49c/public_url",
    artwork: "google-gemini-agent-development",
  },
  {
    title: "Claude Certified Architect - Professional",
    issuer: "Anthropic",
    issuedOn: "2026-11-01",
    href: "https://www.credly.com/badges/3857efc1-ed14-45ef-89f3-583e87aaa9dc",
    artwork: "claude-architect-professional",
  },
  {
    title: "Claude Certified Architect - Foundations",
    issuer: "Anthropic",
    issuedOn: "2026-11-04",
    href: "https://www.credly.com/badges/039563eb-94a7-41cd-b083-dd58b1326419",
    artwork: "claude-architect-foundations",
  },
  {
    title: "Claude Certified Developer - Foundations",
    issuer: "Anthropic",
    issuedOn: "2026-10-26",
    href: "https://www.credly.com/badges/13eb11c2-9396-4a4b-9da1-a8bcbc6c22b7",
    artwork: "claude-developer-foundations",
  },
  {
    title: "Claude Certified Associate - Foundations",
    issuer: "Anthropic",
    issuedOn: "2026-11-10",
    href: "https://www.credly.com/badges/23e67df4-8892-4a2c-a765-4f5a7fb64b34",
    artwork: "claude-associate-foundations",
  },
];

const developmentCertifications: Certification[] = [
  {
    title: "Web Dev & DevOps (0-1) | Cohort 2.0",
    issuer: "100xDevs",
    issuedOn: "2026-12-02",
    href: "https://100xdevs.com/share-certificate/cmx6kfifn00l9150oaarphuil",
    artwork: "100xdevs",
  },
  {
    title: "Web3 Cohort 3.0",
    issuer: "100xDevs",
    issuedOn: "2026-12-02",
    href: "https://100xdevs.com/share-certificate/cmx6kersf00ui0t0o1l2je12p",
    artwork: "100xdevs",
  },
  {
    title: "Introduction to Front-End Development",
    issuer: "Meta via Coursera",
    href: "https://www.coursera.org/account/accomplishments/verify/AK579SJFNUH9",
    artwork: "meta",
  },
  {
    title: "Programming with JavaScript",
    issuer: "Meta via Coursera",
    href: "https://www.coursera.org/account/accomplishments/verify/HLPQSDZ368JB",
    artwork: "meta",
  },
];

const groups = [
  { id: "cloud-certifications", title: "Cloud", certifications: cloudCertifications },
  { id: "development-certifications", title: "Development", certifications: developmentCertifications },
];

const issueDateFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function CertificationsSection() {
  return (
    <section id="certifications" className="portfolio-section" aria-labelledby="certifications-title">
      <div className="section-heading">
        <h2 id="certifications-title">Certifications</h2>
        <span className="section-note section-note-left" aria-hidden="true">Verify badges <span /></span>
      </div>
      {groups.map(({ id, title, certifications }) => (
        <div className="certification-group" key={id}>
          <h3 id={id}>{title}</h3>
          <ul className="certification-list" role="list" aria-labelledby={id}>
            {certifications.map(({ title, issuer, href, artwork, issuedOn }) => (
              <li key={href}>
                <a className="certification-link" href={href} target="_blank" rel="noopener">
                  <Image
                    className={
                      artwork === "meta" || artwork === "100xdevs"
                        ? "certification-artwork certification-issuer-logo"
                        : "certification-artwork"
                    }
                    src={`/certification-badges/${artwork}.webp`}
                    alt=""
                    width={48}
                    height={48}
                    unoptimized
                  />
                  <span className="certification-label">
                    <span className="certification-title">{title}</span>
                    <span className="certification-issuer">
                      {issuer}
                      {issuedOn && <> · <time dateTime={issuedOn}>{issueDateFormatter.format(new Date(issuedOn))}</time></>}
                    </span>
                  </span>
                  <span className="certification-action">View certificate <ArrowUpRight size={15} aria-hidden="true" /></span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
