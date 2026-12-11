import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { Crosshair, Globe } from "lucide-react";
import { useLocation } from "../../hooks/LocationContext";
import "./styles.css";

L.Icon.Default.mergeOptions({ iconUrl: markerIcon, iconRetinaUrl: markerIcon2x, shadowUrl: markerShadow });

const CARTO_API_KEY = import.meta.env.VITE_CARTO_API_KEY;

const LAYERS = {
  dark: { label: "Dark", url: `https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png?key=${CARTO_API_KEY}`, attr: "&copy; OpenStreetMap contributors &copy; CARTO" },
  streets: { label: "Streets", url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", attr: "&copy; OpenStreetMap contributors" },
  satellite: { label: "Satellite", url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", attr: "Tiles &copy; Esri" },
};
const DEFAULT_CENTER = [12, 42];

function zoomFor(area) {
  if (!area) return 5;
  if (area > 8e6) return 3;
  if (area > 2e6) return 4;
  if (area > 4e5) return 5;
  if (area > 8e4) return 6;
  if (area > 8e3) return 7;
  return 8;
}

// flies only when the focus key changes (the old code re-centred on every render)
function Controller({ center, zoom, focusKey }) {
  const map = useMap();
  useEffect(() => { map.flyTo(center, zoom, { duration: 1.1 }); /* eslint-disable-next-line */ }, [focusKey]);
  useEffect(() => { const t = setTimeout(() => map.invalidateSize(), 250); return () => clearTimeout(t); }, [map]);
  return null;
}

function Events({ onPick, readout }) {
  useMapEvents({
    click(e) { onPick(e.latlng.lat, e.latlng.lng); },
    mousemove(e) {
      if (readout.current) readout.current.textContent = `${e.latlng.lat.toFixed(2)}°, ${e.latlng.lng.toFixed(2)}°`;
    },
  });
  return null;
}

function MapUI({ layer, setLayer }) {
  const map = useMap();
  const ref = useRef(null);
  const { detectLocation } = useLocation();
  useEffect(() => {
    if (ref.current) { L.DomEvent.disableClickPropagation(ref.current); L.DomEvent.disableScrollPropagation(ref.current); }
  }, []);
  return (
    <div className="ws-map-ui" ref={ref}>
      <div className="ws-seg">
        {Object.entries(LAYERS).map(([k, v]) => (
          <button key={k} type="button" className={layer === k ? "on" : ""} onClick={() => setLayer(k)}>{v.label}</button>
        ))}
      </div>
      <button type="button" className="ws-map-btn" onClick={detectLocation} title="My location"><Crosshair size={16} /></button>
      <button type="button" className="ws-map-btn" onClick={() => map.flyTo([20, 10], 2, { duration: 1 })} title="World view"><Globe size={16} /></button>
    </div>
  );
}

function WorldMap() {
  const { located, pending, pickPoint, country, isLoading } = useLocation();
  const [layer, setLayer] = useState("satellite");
  const readout = useRef(null);

  const hasPoint = Array.isArray(located) && located.length === 2;
  const center = pending || (hasPoint ? located : DEFAULT_CENTER);
  const zoom = country && hasPoint ? zoomFor(country.area) : 3;
  const focusKey = `${country?.cca3 || "none"}|${center[0].toFixed(2)},${center[1].toFixed(2)}`;
  const L1 = LAYERS[layer];

  return (
    <div className="ws-map-inner">
      <MapContainer center={center} zoom={zoom} scrollWheelZoom className="ws-map" worldCopyJump>
        <Controller center={center} zoom={zoom} focusKey={focusKey} />
        <TileLayer key={layer} attribution={L1.attr} url={L1.url} />
        <Events onPick={pickPoint} readout={readout} />
        <MapUI layer={layer} setLayer={setLayer} />
        {(hasPoint || pending) && (
          <Marker position={center}>
            <Popup>
              <strong>{country?.name || "Selected point"}</strong>
              {country?.capital?.[0] && <div>Capital: {country.capital[0]}</div>}
              <div>{center[0].toFixed(3)}°, {center[1].toFixed(3)}°</div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
      <div className="ws-map-hint">👆 Tap anywhere on the map to explore that country</div>
      <div className="ws-map-coords" ref={readout}>—</div>
      {isLoading && <div className="ws-map-loading">Locating…</div>}
    </div>
  );
}

export default WorldMap;





// import { useLocation } from "../../hooks/LocationContext";
// import "./styles.css";

// import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";

// function Map() {
//   const {located, setlocated, setMapLocation, country, setLocationMode} = useLocation();
//   const lat = located[0] || 12;
//   const lng = located[1] || 42;
//   const name = country.name?.common;


//   return (
//     <MapContainer
//       center={[lat, lng]}
//       zoom={6}
//       scrollWheelZoom={true}
//       className="map"
//     >
//       <ChangeView center={[lat, lng]} />

//       <TileLayer
//         attribution='&copy; OpenStreetMap contributors'
//         url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//       />


//       <MapClick
//         onClick={({ lat, lng }) => {
//           setLocationMode(()=> `search`)
//           setlocated([lat, lng]);
//           setMapLocation([lat, lng])
//         }}
//       />


//       <Marker position={[lat, lng]}>
//         <Popup>{name}</Popup>
//       </Marker>

//     </MapContainer>
//   );
// }

// export default Map;



// function ChangeView({ center }) {
//   const map = useMap();
//   map.setView(center);
//   return null;
// }




// function MapClick({ onClick }) {
//   useMapEvents({
//     click(e) {
//       const { lat, lng } = e.latlng;
//       onClick({ lat, lng });
//     },
//   });
//   return null;
// }