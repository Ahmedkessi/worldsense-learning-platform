// src/pages/About_Developer.jsx
import "./styles.css";
import DeveloperImage from "../assets/DeveloperImage.jpg";
import { useState } from "react";
import AppNavigation from "../components/UI/AppNavigation";
import { Youtube, Facebook, Mails, ChevronDown } from "lucide-react";

const SKILLS = [
  ["Core", ["HTML", "CSS", "SASS", "JavaScript (ES6+)", "React JS", "Supabase"]],
  ["Frameworks & State", ["React", "Redux Toolkit", "React Router", "Context API"]],
  ["Data & APIs", ["REST APIs", "Fetch / AbortController", "JSON", "Express (basics)"]],
];

const FEATURES = [
  ["🗺️", "Interactive world map", "Tap anywhere to open that country. Dark, street and satellite layers."],
  ["🔎", "Smart search", "Instant suggestions with flags, capitals and population."],
  ["📊", "Rich country profile", "Facts, languages, currencies, neighbours, local time and more."],
  ["⛅", "Live weather", "Current conditions, 7-day forecast, hourly charts, UV and air quality."],
  ["📸", "Photo gallery", "A lightbox gallery with proper photographer credits."],
  ["🎬", "Videos in 12 categories", "Travel guides, news, food, football, songs, culture and more."],
  ["💱", "Currency converter", "Convert major currencies into the local currency."],
  ["⚖️", "Compare countries", "Put up to three countries side by side."],
  ["🧠", "Geo Challenges", "Quick quizzes that give Explorer Points and badges."],
  ["❤️", "Favourites & stats", "Ratings, tags, notes, bucket list, filters, export and progress tracking."],
];

const STEPS = [
  ["1", "Discover", "Search or tap the map to open a country."],
  ["2", "Explore", "Read the facts, check the weather, browse photos and videos."],
  ["3", "Save", "Rate it, tag it and add notes to your Favourites."],
  ["4", "Learn & play", "Practice with quizzes and challenges to remember more."],
];

const STACK = [
  ["Frontend", ["React", "Vite", "React Router", "Lucide icons"]],
  ["State", ["Redux Toolkit", "React Context", "localStorage"]],
  ["Maps & Media", ["Leaflet", "OpenStreetMap", "Unsplash", "YouTube Data API v3"]],
  ["Data APIs", ["REST Countries", "Open-Meteo", "Wikipedia", "GeoNames", "ExchangeRate-API", "OpenTDB"]],
];

const SOURCES = [
  ["REST Countries", "Country data", "https://restcountries.com"],
  ["Open-Meteo", "Weather & air quality (CC BY 4.0)", "https://open-meteo.com"],
  ["OpenStreetMap", "Map data © contributors", "https://www.openstreetmap.org/copyright"],
  ["Wikipedia", "Country descriptions", "https://www.wikipedia.org"],
  ["Unsplash", "Photography", "https://unsplash.com"],
  ["YouTube", "Videos", "https://www.youtube.com"],
  ["GeoNames", "Reverse geocoding", "https://www.geonames.org"],
  ["ExchangeRate-API", "Exchange rates", "https://www.exchangerate-api.com"],
];

const ROADMAP = [
  ["Now", "Compare tool, Explorer Points, badges and 12 video categories"],
  ["Next", "Trip planner, offline favourites and shareable country cards"],
  ["Later", "Multi-language interface, learning paths and leaderboards"],
];

const FAQ = [
  ["Is WorldSense free?", "Yes. Exploring countries, weather, photos and videos is free."],
  ["Where is my data stored?", "Favourites, points and badges are stored in your own browser (localStorage). Nothing is sold or shared."],
  ["Why do I need a Quiz account to save a country?", "Saved countries are linked to your Quiz profile so your learning progress stays together."],
  ["How accurate is the data?", "Data comes from public APIs. Population and weather are indicative and can differ slightly from official sources."],
  ["I found a bug or have an idea", "Please message the developer using the contact button above."],
];

function About_Developer() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [btnMessage, setBtnMessage] = useState("");

  return (
    <>
      <AppNavigation />
      <div className="page ab-root">
        {/* <h3>About & Developer</h3> */}
        <Developer>
          <DeveloperInfo setIsOpen={setIsOpen} setMessage={setMessage} setBtnMessage={setBtnMessage} />
        </Developer>
        <About />
        {isOpen && <MsgBox msg={message} btnMsg={btnMessage} setIsOpen={setIsOpen} />}
      </div>
    </>
  );
}

export default About_Developer;

function Developer({ children }) {
  return <div className="ab-wrap">{children}</div>;
}

function DeveloperInfo({ setIsOpen, setMessage, setBtnMessage }) {
  function handleWhatsAppClick() {
    setIsOpen(true);
    setMessage("✨ WhatsApp contact link available");
    setBtnMessage("Open Link ↗️");
  }
  function handleUnavailable() {
    setIsOpen(true);
    setMessage("This link is currently unavailable.");
    setBtnMessage("⬅️ Go Back");
  }

  return (
    <>
      <section className="ab-hero">
        <img className="ab-photo" src={DeveloperImage} alt="Ahmed Osman" />
        <div className="ab-hero-txt">
          <span className="ab-status"><i /> Open to opportunities</span>
          <h2 className="ab-name">Ahmed Osman</h2>
          <p className="ab-role">Full Stack Developer · Mogadishu, Somalia</p>
          <p className="ab-num">+252 614643008</p>
          <div className="ab-skills">
            {SKILLS.map(([g, items]) => (
              <div key={g}>
                <span className="ab-skill-g">{g}</span>
                <div className="ab-tags">{items.map((s) => <em key={s}>{s}</em>)}</div>
              </div>
            ))}
          </div>
          <div className="ab-links">
            <button className="ab-btn ab-btn-primary" onClick={handleWhatsAppClick}><Mails size={16} /> Contact me</button>
            <button className="ab-icon" onClick={handleUnavailable} aria-label="Facebook"><Facebook size={18} /></button>
            <button className="ab-icon" onClick={handleUnavailable} aria-label="YouTube"><Youtube size={18} /></button>
          </div>
        </div>
      </section>

      <section className="ab-card">
        <h2>👨‍💻 About the Developer</h2>
        <p>
          WorldSense was founded and developed by Ahmed Osman, an independent student developer passionate about technology, software engineering, and building meaningful digital products.
          The project reflects an end-to-end development journey involving product conception, interface design, system architecture, frontend and backend development, API integrations, debugging, and continuous improvement.
          AI-powered tools have been incorporated into the development workflow to support research, problem-solving, code implementation, debugging, and technical exploration. These tools complement the development process, while the project's direction, feature requirements, design decisions, integration, testing, and overall vision remain guided by its developer.
          The development philosophy emphasizes continuous learning, practical engineering, maintainable architecture, accessibility, and meaningful user experiences.
          WorldSense represents an ongoing commitment to learning, experimentation, and turning ideas into functional software products.
        </p>
        {/* <p>
          WorldSense was independently designed and developed by Ahmed Osman, a student and Full Stack developer focused on building modern, scalable, and production-ready web applications.
          This project was planned, architected, and implemented end-to-end by one developer. From UI design and component structure to state management, API integrations, debugging, and performance optimization, every technical decision and line of code was executed personally.
        </p>
        <p>
          Artificial intelligence tools were used strictly for research, API exploration, and troubleshooting support, while all engineering and system design were completed independently.
          The development approach emphasizes clean architecture, maintainable code, strong user experience, and real-world engineering standards. WorldSense represents continuous growth, discipline, and practical software craftsmanship rather than a tutorial or team-built project.
        </p> */}
      </section>
    </>
  );
}

function About() {
  return (
    <div className="ab-wrap">
      <section className="ab-card">
        <h2>📘 About the Platform</h2>
        <p>
          WorldSense is an interactive global exploration and geography platform designed to make discovering, understanding, and learning about our world more accessible, engaging, and informative.
          Through an interactive map and intelligent country search, users can explore countries and access a wide range of geographical, demographic, cultural, and environmental information. The platform brings together multiple data sources to present information through an integrated experience, including country profiles, population statistics, languages, currencies, regional information, weather conditions, images, and curated video content.
          Beyond basic geographical exploration, WorldSense aims to create a more engaging learning experience through interactive features, multimedia content, and tools that encourage curiosity and independent discovery.
          Built with modern web technologies and an evolving architecture, the platform focuses on usability, responsive design, performance, and integration of external services.
          WorldSense is an evolving independent project, continuously improved through experimentation, technological exploration, and new ideas.
        </p>
        {/* <p>
          WorldSense is an interactive geography and data exploration platform that transforms global information into a clear, visual, and engaging experience.
          Users can explore countries through direct map interaction or smart search and instantly access structured insights including population, languages, currency, region details, real-time weather conditions, country descriptions, curated images, and related videos.
        </p>
        <p>
          The platform combines multiple external data sources into one cohesive interface to make learning about the world simple, fast, and practical.
          Built as a single-page application, WorldSense prioritizes performance, usability, and clean architecture to deliver a smooth and modern user experience.
        </p> */}
        <div className="ab-numbers">
          <div><b>195</b><span>Countries</span></div>
          <div><b>12</b><span>Video categories</span></div>
          <div><b>8</b><span>Data sources</span></div>
          <div><b>7-day</b><span>Forecasts</span></div>
        </div>
      </section>

      <section className="ab-card">
        <h2>🧭 Key Features</h2>
        <div className="ab-features">
          {FEATURES.map(([i, t, d]) => (
            <div key={t} className="ab-feature"><span>{i}</span><b>{t}</b><p>{d}</p></div>
          ))}
        </div>
      </section>

      <section className="ab-card">
        <h2>🚦 How it works</h2>
        <div className="ab-steps">
          {STEPS.map(([n, t, d]) => (
            <div key={n} className="ab-step"><i>{n}</i><b>{t}</b><p>{d}</p></div>
          ))}
        </div>
      </section>

      <section className="ab-card">
        <h2>🚀 Technology Stack</h2>
        <div className="ab-stack">
          {STACK.map(([g, items]) => (
            <div key={g}><span className="ab-skill-g">{g}</span><div className="ab-tags">{items.map((s) => <em key={s}>{s}</em>)}</div></div>
          ))}
        </div>
      </section>

      <section className="ab-card">
        <h2>🙏 Data sources & credits</h2>
        <ul className="ab-sources">
          {SOURCES.map(([n, d, u]) => (
            <li key={n}><a href={u} target="_blank" rel="noreferrer">{n}</a><span>{d}</span></li>
          ))}
        </ul>
      </section>

      <section className="ab-card">
        <h2>🛣️ Roadmap</h2>
        <ul className="ab-road">
          {ROADMAP.map(([w, t]) => <li key={w}><b>{w}</b><span>{t}</span></li>)}
        </ul>
      </section>

      <section className="ab-card">
        <h2>❓ FAQ</h2>
        {FAQ.map(([q, a]) => (
          <details key={q} className="ab-faq"><summary>{q}<ChevronDown size={16} /></summary><p>{a}</p></details>
        ))}
      </section>

      <footer className="ab-footer">
        © {new Date().getFullYear()} WorldSense. Developed by Ahmed_Osman. All rights reserved.
      </footer>
    </div>
  );
}

function MsgBox({ msg, btnMsg, setIsOpen }) {
  const isNegative = msg.includes("unavailable");
  const link = isNegative ? "#" : "https://wa.me/252615666376";
  const close = () => setIsOpen(false);

  return (
    <div className="ab-msg-back" onClick={close}>
      <div className="ab-msg" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <p>{msg}</p>
        <div className="ab-msg-btns">
          <button className="ab-btn" onClick={close}>Back</button>
          {!isNegative && (
            <a href={link} target="_blank" rel="noopener noreferrer" onClick={close} className="ab-btn ab-btn-primary">{btnMsg}</a>
          )}
        </div>
      </div>
    </div>
  );
}











///-----------------------------------------------
// import "./styles.css";
// import DeveloperImage from "../assets/DeveloperImage.jpg";
// import { useState } from "react";
// import AppNavigation from "../components/UI/AppNavigation";
// import { Youtube, Facebook, Mails } from "lucide-react";

// function About_Developer() {
//   const [isOpen, setIsOpen] = useState(false);
//   const [message, setMessage] = useState(``);
//   const [btnMessage, setBtnMessage] = useState(``);
  
//   return (
//     <>
//     <AppNavigation />
//     <div className="page">
//       <h3>About & Developer</h3>
//       <Developer>
//         <DeveloperInfo
//           setIsOpen={setIsOpen}
//           setMessage={setMessage}
//           setBtnMessage={setBtnMessage}
//         />
//       </Developer>

//       <About />

//       {isOpen && (
//         <MsgBox msg={message} btnMsg={btnMessage} setIsOpen={setIsOpen} />
//       )}
//     </div>
//     </>
//   );
// }

// export default About_Developer;

// function Developer({ children }) {
//   return (
//     <div className="container-card">
//       {children}
//     </div>
//   );
// }

// function DeveloperInfo({ setIsOpen, setMessage, setBtnMessage }) {

//   function handleWhatsAppClick() {
//     setIsOpen(true);
//     setMessage(`✨ WhatsApp contact link available`);
//     setBtnMessage(`Open Link ↗️`);
//   }

//   function handleFacebookClick() {
//     setIsOpen(true);
//     setMessage(`This link is currently unavailable.`);
//     setBtnMessage(`⬅️ Go Back`);
//   }

//   function handleYoutubeClick() {
//     handleFacebookClick();
//   }

//   return (
//     <>
//     <div className="developer--info">
//       <div className="developer--background">
//         <img className="img" src={DeveloperImage} alt="Developer_image" />
//         <div>
//           <p className="name">Ahmed Osman Ahmed</p>
//           <p className="num">+252 615666376</p>
//           <p className="dev">Front-End Developer</p>
//           <p className="languages">
//             HTML <span>|</span> CSS <span>|</span> SASS <span>|</span>{" "}
//             JavaScript <span>|</span> React <span>|</span> Redux <span>|</span> APIs
//           </p>

//           <div className="links">
//             <div className="icon" onClick={handleWhatsAppClick}>
//               <Mails size={20} />
//             </div>

//             <div className="icon" onClick={handleFacebookClick}>
//                <Facebook size={20} />
//             </div>

//             <div className="icon" onClick={handleYoutubeClick}>
//                <Youtube size={20} />
//             </div>
//           </div>

//         </div>
//       </div>

//       <div className="card c-1">
//           <h2>👨‍💻 About the Developer</h2>
//           <p>
//           WorldSense was independently designed and developed by Ahmed Osman Ahmed, a student and front-end developer focused on building modern, scalable, and production-ready web applications.
//           This project was planned, architected, and implemented end-to-end by one developer. From UI design and component structure to state management, API integrations, debugging, and performance optimization, every technical decision and line of code was executed personally.
//           Artificial intelligence tools were used strictly for research, API exploration, and troubleshooting support, while all engineering and system design were completed independently.
//           The development approach emphasizes clean architecture, maintainable code, strong user experience, and real-world engineering standards. WorldSense represents continuous growth, discipline, and practical software craftsmanship rather than a tutorial or team-built project.
//           </p>
//         </div>
//     </div>
//     </>
//   );
// }

// function About() {
//   return (
//     <div className="container-card c-c-1">
//       <div className="c-c-1">
//         <div className="card">
//           <h2>📘 About the Platform</h2>
//           <p>
//           WorldSense is an interactive geography and data exploration platform that transforms global information into a clear, visual, and engaging experience.
//           Users can explore countries through direct map interaction or smart search and instantly access structured insights including population, languages, currency, region details, real-time weather conditions, country descriptions, curated images, and related videos.
//           The platform combines multiple external data sources into one cohesive interface to make learning about the world simple, fast, and practical.
//           Built as a single-page application, WorldSense prioritizes performance, usability, and clean architecture to deliver a smooth and modern user experience.
//           </p>
//         </div>



//         <div className="card">
//           <h2>🧭 Key Features</h2>
//           <p>
//           Interactive world map with click-to-explore navigation<br/>
//           Smart country search with detailed statistics and insights<br/>
//           Real-time weather data by location<br/>
//           Country images and places gallery integration<br/>
//           Country videos powered by YouTube Data v3 API<br/>
//           Favorites system for saving countries<br/>
//           Personal notes and learning history tracking<br/>
//           Quiz module for reinforcing geographical knowledge<br/>
//           Fast, responsive single-page application performance
//           </p>
//         </div>



//         <div className="card">
//           <h2>🚀 Technology Stack:</h2>
//           <ul>
//             <li>React (Hooks & component architecture)</li>
//             <li>Redux Toolkit for state management</li>
//             <li>React Router for navigation</li>
//             <li>Vite for development and build tooling</li>
//             <li>Leaflet & OpenStreetMap for interactive mapping</li>
//             <li>REST Countries API for country data</li>
//             <li>Weather APIs for live forecasts</li>
//             <li>Unsplash Image API for country images</li>
//             <li>YouTube Data v3 API for country videos</li>
//             <li>Modern JavaScript (ES6+)</li>
//           </ul>
//         </div>

//       </div>

//       <footer>
//         © {new Date().getFullYear()} WorldSense. Developed by Ahmed_Osman. All rights reserved.
//       </footer>
//     </div>
//   );
// }
// function MsgBox({ msg, btnMsg, setIsOpen }) {
//   const isNegative = msg.includes("unavailable");

//   const link = isNegative
//     ? "#"
//     : "https://wa.me/252615666376";

//   const target = isNegative ? "_self" : "_blank";

//   function handleClick() {
//     setIsOpen(false);
//   }

//   return (
//     <div className="msg-back">
//       <div className="msg-box">
//         <p>{msg}</p>

        

//         <div style={{display: "flex", gap: `10px`}}>
//           {<button onClick={handleClick}>back</button>}
//           {!isNegative &&
//             <a
//             href={link}
//             target={target}
//             rel={target === "_blank" ? "noopener noreferrer" : undefined}
//             onClick={handleClick}
//             className="btn"
//           >
//             {btnMsg}
//           </a>
//         }
//         </div>
//       </div>
//     </div>
//   );
// }

