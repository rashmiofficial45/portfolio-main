import { GraduationCap } from "lucide-react";
import { education } from "@/data/education";

export default function EducationSection() {
  return (
    <ul className="education-list" role="list">
      {education.map(({ id, institution, degree, location, graduationYear, cgpa }) => (
        <li className="education-entry" key={id}>
          <span className="icon-tile"><GraduationCap size={18} aria-hidden="true" /></span>
          <div>
            <h3>{institution}</h3>
            <p>{degree}</p>
            <div className="education-details">
              <span>{location}</span>
              <span>Graduated <time dateTime={String(graduationYear)}>{graduationYear}</time></span>
              {cgpa && <span>CGPA {cgpa}</span>}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
