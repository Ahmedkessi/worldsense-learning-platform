import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { useLocation } from "../../hooks/LocationContext";
import { useExplorer } from "../../hooks/ExplorerContext";
import { fetchPhotos } from "../../utils/countryApi";
import "./styles.css";

function CountryImages() {
  const { country, images, setImages } = useLocation();
  const { markEvent } = useExplorer();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(-1);
  const [tick, setTick] = useState(0);
  const name = country?.name;

  useEffect(() => {
    if (!name) return;
    const ctrl = new AbortController();
    setLoading(true);
    setError("");
    setImages([]);
    setOpen(-1);
    fetchPhotos(`${name} travel`, ctrl.signal)
      .then((list) => {
        if (ctrl.signal.aborted) return;
        if (!list.length) setError(`No photos found for ${name}.`);
        setImages(list);
      })
      .catch((e) => { if (e.name !== "AbortError") setError(e.message || "Failed to load photos."); })
      .finally(() => { if (!ctrl.signal.aborted) setLoading(false); });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, tick]);

  const go = useCallback((d) => setOpen((i) => (i < 0 ? i : (i + d + images.length) % images.length)), [images.length]);
  useEffect(() => {
    if (open < 0) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(-1);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, go]);

  if (!name) return null;
  const cur = images[open];

  return (
    <article className="ws-card">
      <p className="ws-eyebrow">📸 Photos of {name}</p>
      {loading && (
        <div className="ws-mosaic">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="ws-skel" />)}</div>
      )}
      {error && !loading && (
        <div className="ws-error-row">
          <p className="ws-error">{error}</p>
          <button className="ws-btn" onClick={() => setTick((t) => t + 1)}>Try again</button>
        </div>
      )}
      {!loading && images.length > 0 && (
        <>
          <div className="ws-mosaic">
            {images.map((img, i) => (
              <button key={img.id} className="ws-mosaic-item" onClick={() => { setOpen(i); markEvent("gallery"); }} aria-label={`Open photo ${i + 1}`}>
                <img src={img.thumb || img.src} alt={img.alt} loading="lazy" />
              </button>
            ))}
          </div>
          <p className="ws-credit">Photos from <a href="https://unsplash.com/?utm_source=worldsense&utm_medium=referral" target="_blank" rel="noreferrer">Unsplash</a> — click a photo to enlarge</p>
        </>
      )}

      {cur && (
        <div className="ws-lightbox" role="dialog" aria-modal="true" onClick={() => setOpen(-1)}>
          <button className="ws-lb-close" onClick={() => setOpen(-1)} aria-label="Close"><X size={22} /></button>
          <button className="ws-lb-nav l" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous"><ChevronLeft size={28} /></button>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={cur.src} alt={cur.alt} />
            <figcaption>
              <span>{open + 1}/{images.length} · Photo by <a href={cur.authorUrl} target="_blank" rel="noreferrer">{cur.author}</a> on <a href={cur.link} target="_blank" rel="noreferrer">Unsplash <ExternalLink size={11} /></a></span>
            </figcaption>
          </figure>
          <button className="ws-lb-nav r" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next"><ChevronRight size={28} /></button>
        </div>
      )}
    </article>
  );
}

export default CountryImages;







//------------------------------------------------------------

// import { useEffect, useState } from "react";
// import "./styles.css";
// import LoadingPageSpinner from "../UI/LoadingPageSpinner";
// import Error from "../UI/Error";
// import { useLocation } from "../../hooks/LocationContext";

// function CountryImages() {
//     const {country, images, setImages, isLoading:laoding} = useLocation()
//     const [isLoading, setIsloading] = useState(false)
//     const [error, setError] = useState(``)

//     useEffect(()=> {
//         async function fetchImgs() {
//             try {
//                 setError(``)
//                 setIsloading(true)
//                 const res = await fetch(`https://api.unsplash.com/search/photos?query=${country?.name?.common}&per_page=10`,
//                 {
//                     headers: {
//                     Authorization: "Client-ID mKdZ296JNUSiZslJVABlBYHoEalL2PS2CvZK4J93U6c"
//                     }
//                 }
//                 );
//                 if(res.ok !== true) throw new Error(`Failed to fetch`)

//                 const data = await res.json();
//                 if(!data) throw new Error(`${country?.name?.common} images was not found!`)
//                 setImages(()=> data.results.map(img => img.urls.regular).slice(0,14));
//                 setIsloading(false)
//             }

//             catch(err) {
//                 setError(err.message)
//             }
//         }

//         fetchImgs();
//     }, [country?.name?.common])

//     if(laoding) return <LoadingPageSpinner type="small" msg={`Loading images...`} />
    
//     return (
//         <>
//         <h4 style={{marginTop: `70px`}}>Captured Moments 🎥</h4>
//         {error ? <Error msg={error} type="full" /> :

//         (isLoading ? (
//           <LoadingPageSpinner type="small" msg={`Loading images...`} />
//         ) : (
//         <div className="country-image">
//           {images.map((src, i) => 
//             <div className={`d-${i+1}`}>
//                 <img key={i} className={`img-${i+1}`} src={src} alt={country?.name?.common} />
//             </div>
//         )}
//         </div> 
//         ))}  
//         </>   
//     );
//     };

// export default CountryImages ;
// //<img key={i} className={`img-${i+1}`} src={src} alt={country?.name?.common} />