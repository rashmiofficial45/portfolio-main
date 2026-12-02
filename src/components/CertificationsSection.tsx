import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { certificationGroups } from "@/data/certifications";

const issueDateFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function CertificationsSection() {
  return (
    <>
      {certificationGroups.map(({ id, title, certifications }) => (
        <div className="certification-group" key={id}>
          <h3 id={id}>{title}</h3>
          <ul className="certification-list" role="list" aria-labelledby={id}>
            {certifications.map(({ title, issuer, href, artwork, issuerLogo, issuedOn }) => (
              <li key={href}>
                <a className="certification-link" href={href} target="_blank" rel="noopener">
                  <Image
                    className={
                      issuerLogo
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
    </>
  );
}
