import { ArrowUpRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import { certificationCount, certificationGroups } from "@/data/certifications";

const issueDateFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function CertificateGroups({ featured }: { featured: boolean }) {
  return (
    <>
      {certificationGroups.map(group => {
        const certifications = group.certifications.filter(item => Boolean(item.featured) === featured);
        if (!certifications.length) return null;
        // Both groups remain in the DOM while collapsed, so their heading IDs must stay distinct.
        const id = featured ? group.id : `${group.id}-more`;
        return (
          <div className="certification-group" key={id}>
            <h3 id={id}>{group.title}</h3>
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
        );
      })}
    </>
  );
}

export default function CertificationsSection() {
  const hasMore = certificationGroups.some(group => group.certifications.some(item => !item.featured));
  return (
    <>
      {/* Add records in src/data/certifications.ts. Only featured badges appear before expansion. */}
      <CertificateGroups featured />
      {hasMore && (
        <details className="certification-more">
          <summary>
            <span>View all {certificationCount} certifications</span>
            <span>Show fewer certifications</span>
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <CertificateGroups featured={false} />
        </details>
      )}
    </>
  );
}
