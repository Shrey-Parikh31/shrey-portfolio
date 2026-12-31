import { useEffect, useState } from "react";
import { profile } from "../data/content";
import SignalTracker from "./SignalTracker";
import Pause from "./Pause";
import "./Contact.css";

const clock = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" });

export default function Contact({ page = false }) {
  const Title = page ? "h1" : "h2";
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => clock.format());
  useEffect(() => { const id = setInterval(() => setNow(clock.format()), 10000); return () => clearInterval(id); }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <section id="contact" className="contact" data-ground="cover">
      <div className="wrap">
        <div className="contact-grid">
          <div>
            <Title>Get in touch</Title>
            <p className="contact-sub">For AI, evaluation, platform and forward deployed roles starting in May 2027, or questions about a project.</p>
            <button className="contact-mail" onClick={copy} data-cursor={copied ? "Copied" : "Copy"}>{profile.email}</button>
            <p className="contact-time" role="status">{copied ? "Email address copied." : `It’s ${now} in ${profile.location}.`}</p>
            {page && <a className="btn contact-app" href={`mailto:${profile.email}`}>Open it in your mail app</a>}
          </div>
          <SignalTracker />
        </div>
        <footer className="foot">
          <p>Designed and built by Shrey Parikh. Cover model: <a href="https://sketchfab.com/3d-models/miles-morales-updated-version-50c9b6160b9741718ee558a94c51dab3" target="_blank" rel="noopener noreferrer">Miles Morales</a> by CVRxEarth, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>, relit and posed. Character © Marvel.</p>
          <Pause />
        </footer>
      </div>
    </section>
  );
}
