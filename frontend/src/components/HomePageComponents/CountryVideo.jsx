import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Play, Shuffle } from "lucide-react";
import { useLocation } from "../../hooks/LocationContext";
import { useExplorer } from "../../hooks/ExplorerContext";
import { fetchCountryVideo } from "./fetchCountryVideo";
import { VIDEO_CATEGORIES } from "../../utils/geoData";
import { decodeHTML } from "../../utils/helpers";
import "./styles.css";

function CountryVideo() {
  const { country } = useLocation();
  const { markEvent } = useExplorer();
  const name = country?.name;
  const [started, setStarted] = useState(false);
  const [cat, setCat] = useState("travel");
  const [videos, setVideos] = useState([]);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // reset when the country changes
  useEffect(() => { setStarted(false); setVideos([]); setIdx(0); setPlaying(false); setError(""); setCat("travel"); }, [name]);

  useEffect(() => {
    if (!started || !name) return;
    let cancelled = false;
    const meta = VIDEO_CATEGORIES.find((c) => c.id === cat);
    setLoading(true); setError(""); setPlaying(false); setIdx(0);
    fetchCountryVideo(name, cat, meta?.q || "").then((r) => {
      if (cancelled) return;
      setVideos(r.videos);
      if (!r.videos.length) setError(r.error || `No ${meta?.label.toLowerCase()} videos found for ${name}.`);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [started, name, cat]);

  if (!name) return null;
  const v = videos[idx];
  const step = (d) => { setIdx((i) => (i + d + videos.length) % videos.length); setPlaying(false); };
  const play = () => { setPlaying(true); markEvent("video"); };
  const surprise = () => { if (videos.length > 1) { setIdx(Math.floor(Math.random() * videos.length)); setPlaying(false); } };

  return (
    <article className="ws-card">
      <p className="ws-eyebrow">🎬 Watch {name}</p>
      {!started ? (
        <div className="ws-cta">
          <p className="ws-dim">Travel guides, news, food, football, songs and more — loaded only when you ask, to keep the page fast.</p>
          <button className="ws-btn ws-btn-primary" onClick={() => setStarted(true)}><Play size={14} /> Show videos about {name}</button>
        </div>
      ) : (
        <>
          <div className="ws-cats" role="tablist">
            {VIDEO_CATEGORIES.map((c) => (
              <button key={c.id} role="tab" aria-selected={cat === c.id} className={cat === c.id ? "on" : ""} onClick={() => setCat(c.id)}>
                {c.emoji} {c.label}
              </button>
            ))}
          </div>

          {loading && <div className="ws-skel ws-skel-video" />}
          {!loading && error && <p className="ws-error">{error}</p>}

          {!loading && v && (
            <div className="ws-video-grid">
              <div>
                <div className="ws-player">
                  {playing ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${v.videoId}?autoplay=1&rel=0&modestbranding=1`}
                      title={decodeHTML(v.title)}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen
                    />
                  ) : (
                    <button className="ws-facade" onClick={play} aria-label={`Play ${decodeHTML(v.title)}`}>
                      <img src={v.thumbnail} alt="" />
                      <span className="ws-play"><Play size={28} fill="currentColor" /></span>
                    </button>
                  )}
                </div>
                <h4 className="ws-vtitle">{decodeHTML(v.title)}</h4>
                <p className="ws-dim ws-small">{decodeHTML(v.channel || "")}{v.publishTime ? ` · ${new Date(v.publishTime).toLocaleDateString()}` : ""}</p>
                <div className="ws-actions">
                  <button className="ws-btn" onClick={() => step(-1)}><ChevronLeft size={14} /> Previous</button>
                  <button className="ws-btn" onClick={() => step(1)}>Next <ChevronRight size={14} /></button>
                  <button className="ws-btn" onClick={surprise}><Shuffle size={14} /> Surprise me</button>
                  <a className="ws-btn" href={`https://www.youtube.com/watch?v=${v.videoId}`} target="_blank" rel="noreferrer"><ExternalLink size={14} /> YouTube</a>
                </div>
              </div>
              <ul className="ws-playlist">
                {videos.map((x, i) => (
                  <li key={x.videoId} className={i === idx ? "on" : ""}>
                    <button onClick={() => { setIdx(i); setPlaying(false); }}>
                      <img src={x.thumbnail} alt="" loading="lazy" />
                      <span><b>{decodeHTML(x.title)}</b><small>{decodeHTML(x.channel || "")}</small></span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </article>
  );
}

export default CountryVideo;




//----------------------------------------------------

// import "./styles.css";
// import { useEffect, useState } from "react";
// import { useLocation } from "../../hooks/LocationContext";
// import { fetchCountryVideo } from "./fetchCountryVideo";
// import LoadingPageSpinner from "../UI/LoadingPageSpinner";
// import Error from "../UI/Error"
// import { ArrowBigDown, CheckCircle, CheckCircle2 } from "lucide-react";
// import Button from "../UI/Button";

// function CountryVideo() {
//   const [videos, setVideos] = useState([]);
//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [error, setError] = useState("");
//   const [showVideo, setShowVideo] = useState(false);
//   const { country, isLoading } = useLocation();
//   const countryName = country?.name?.common;

//   // Reset showVideo and videos whenever country changes
//   useEffect(() => {
//     setShowVideo(false);
//     setVideos([]);
//     setCurrentIndex(0);
//     setError("");
//   }, [countryName]);

//   // Fetch videos when user clicks "Watch"
//   useEffect(() => {
//     if (!showVideo || !countryName) return;

//     async function loadVideos() {
//       try {
//         const data = await fetchCountryVideo(countryName);
//         setVideos(data.videos || []);
//         setCurrentIndex(0);
//         setError(()=> data?.error?.length ? data?.error : ``);
//       } catch (err) {
//         console.error("Fetch country video error:", err);
//         setError("Failed to load videos.");
//       }
//     }

//     loadVideos();
//   }, [showVideo, countryName]);

//   if(isLoading) return <LoadingPageSpinner type="small" msg={`Loading videos...`} />

//   if (!showVideo) {
//     return (
//       <div className="btn-show-box">
//         <button className="btn-show" onClick={() => setShowVideo(true)}>
//            Watch videos about {countryName} ▶️
//          </button>
//       </div>
//     );
//   }

//   if (!videos.length && !error.length) {
//     return <LoadingPageSpinner type="small" msg="Loading videos..." />;
//   }

//   if(error.length && error !== `No more videos available for this country.`) return <Error type={`small`} msg={error} />

//   const currentVideo = videos[currentIndex];

//   if (!currentVideo) {
//     setError(`No videos available for this country.`)
//     return;
//   }
  
//   const nextVideo = () => {
//     if (currentIndex + 1 < videos.length) {
//       setError("");
//       setCurrentIndex(currentIndex + 1);
//     } else {
//       setError("No more videos available for this country.");
//     }
//   };

//   const prevVideo = () => {
//     if (currentIndex > 0) {
//       setError("");
//       setCurrentIndex(currentIndex - 1);
//     } else {
//       setError("No more videos available for this country.");
//     }
//   };



//   return (
//     <div className="vid-flex">    
//       <div className="vid-container">
//       <h4>Travel Guides</h4>
        
//         <p className="vid-title">{decodeHTML(currentVideo.title)}</p>
//         <iframe
//           className="vid-box"
//           width="800"
//           height="450"
//           src={`https://www.youtube.com/embed/${currentVideo.videoId}`}
//           title={currentVideo.title}
//           allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
//           allowFullScreen
//         ></iframe>

//         {videos.length > 1 && (
//           <div style={{ marginTop: "10px" }}>
//             <div className="btns">
//               <Button newStyle="py-1 px-5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors border border-[grey] text-grey-100" handleClick={prevVideo}>⏮️ Previous video</Button>
//               <Button newStyle="py-1 px-5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors border border-[grey] text-grey-100" handleClick={nextVideo}>Next video ⏭️</Button>
//             </div>
//             {error && <p className="err">{error}</p>}
//             <br />
            
//           </div>
//         )}
//       </div>

//       <div className="v">
//         <p className="result-pages">
//                 Showing video {currentIndex + 1} of {videos.length}
//         </p>
//         <div className="videos">
//           <div className="scroll-btn">
//             <ArrowBigDown></ArrowBigDown>
//           </div>
//            {videos.map((vid, i)=> <AllVideos index={i} currentIndex={currentIndex} video={vid} key={vid.videoId} vids={videos} setCurrentIndex={setCurrentIndex} />)}
//       </div>
//       </div>
//     </div>
//   );
// }


// function AllVideos({video, vids, setCurrentIndex, index, currentIndex}) {
// const isTrue = currentIndex === index;
// const width = window.innerWidth;
// const slice = width > 397 ? 36 : 24;

//   function handleClick() {
//     setCurrentIndex(()=> vids.findIndex(v => v.videoId === video.videoId))
//   }
  
//   return(
//     <li className={`list-video ${isTrue ? `current-video` : ``}`} onClick={handleClick}>
//       <img src={video.thumbnail} alt={video.description} />
//       <div className="about-video">
//         <p className="title">{decodeHTML(video?.title?.slice(0,slice))}{video?.title?.length > slice ? `...` : ``}</p>
//         <p className="channel">
//           <CheckCircle></CheckCircle>
//           {decodeHTML(video?.channel)}
//         </p>
//         <p className="time">{video?.publishTime?.split(`T`)[0]}</p>
//       </div>
//     </li>
//   )
// }


// export default CountryVideo;


// function decodeHTML(text = "") {
//   const txt = document.createElement("textarea");
//   txt.innerHTML = text;
//   return txt.value;
// }