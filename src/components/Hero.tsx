import { projects } from "../data/projects";
import { BiographyBackground } from "./BiographyBackground";
import { Gallery } from "./Gallery";
import { profile, resumeUrl } from "../data/profile";
export function Hero() {
  const [first, ...last] = profile.name.split(" ");
  return (
    <section className="hero">
        <BiographyBackground area="hero" />
      <Gallery />
      <div className="intro">
        <div className="identity">
          <h1><span>{first} </span><span>{last.join(" ")}</span></h1>
          <p className="role">{profile.role}</p>
        </div>
        <div className="pitch">
          <p>{profile.intro}</p>
          <div className="quick">
            <a href={profile.links[0][1]} target="_blank" rel="noopener noreferrer">Telegram<i className="out" /></a>
            <a href={resumeUrl} target="_blank" rel="noopener noreferrer" data-resume="">Резюме<i className="out" /></a>
          </div>
        </div>
        <a href={"#frame-"+(projects[0]?.id??"lab")} aria-label="К проектам">
          <svg
            viewBox="0 0 40 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <path d="M20 3v33M6 22l14 14 14-14" />
          </svg>
        </a>
      </div>
    </section>
  );
}
