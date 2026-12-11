import { useEffect, useState } from "react";
import "./styles.css";

const ITEMS = [["overview", "Overview"], ["weather", "Weather"], ["gallery", "Photos"], ["videos", "Videos"], ["tools", "Play & Tools"], ["save", "Save"]];

function SectionNav() {
  const [active, setActive] = useState("overview");

  useEffect(() => {
    const els = ITEMS.map(([id]) => document.getElementById(`ws-${id}`)).filter(Boolean);
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (vis) setActive(vis.target.id.replace("ws-", ""));
      },
      { rootMargin: "-25% 0px -60% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  function go(id) {
    document.getElementById(`ws-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <nav className="ws-secnav" aria-label="Sections">
      {ITEMS.map(([id, label]) => (
        <button key={id} type="button" className={active === id ? "on" : ""} onClick={() => go(id)}>{label}</button>
      ))}
    </nav>
  );
}

export default SectionNav;
