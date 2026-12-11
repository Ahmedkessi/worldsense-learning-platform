import { useEffect, useState } from "react";
import { Cloud, Droplets, Eye, Gauge, Leaf, Mountain, Sun, Sunrise, Sunset, Thermometer, Umbrella, Wind } from "lucide-react";
import { useLocation } from "../../hooks/LocationContext";
import { useExplorer } from "../../hooks/ExplorerContext";
import { aqiInfo, describeWeather, travelTips } from "../../utils/weatherApi";
import { compass, timeShort, weekday } from "../../utils/helpers";
import "./styles.css";

const TABS = [["temp", "Temperature"], ["rain", "Rain"], ["wind", "Wind"], ["humidity", "Humidity"], ["uv", "UV"]];

function CountryWeather() {
  const { country, weatherData: w, weatherLoading, weatherError, airQuality } = useLocation();
  const { units, setUnits, markEvent } = useExplorer();
  const [day, setDay] = useState("");
  const [tab, setTab] = useState("temp");

  useEffect(() => {
    if (w?.today) { setDay(w.today); markEvent("weather"); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w]);

  if (weatherError) return <div className="ws-card"><p className="ws-error">{weatherError}</p></div>;
  if (!w) return <div className="ws-card ws-skel-card">{weatherLoading ? "Loading weather…" : ""}</div>;

  const imp = units === "imperial";
  const T = (c) => (typeof c === "number" ? `${Math.round(imp ? (c * 9) / 5 + 32 : c)}°` : "—");
  const S = (k) => (typeof k === "number" ? `${Math.round(imp ? k * 0.621371 : k)} ${imp ? "mph" : "km/h"}` : "—");

  const cur = w.current;
  const isDay = cur.is_day === 1;
  const now = describeWeather(cur.weather_code, isDay);
  const todayRow = w.daily.find((d) => d.date === w.today) || w.daily[0] || {};
  const aq = aqiInfo(airQuality?.aqi);
  const hours = (w.hourlyByDate[day] || []);
  const tips = travelTips(w);

  const tabCfg = {
    temp: { get: (h) => h.temp, fmt: T },
    rain: { get: (h) => h.pop, fmt: (v) => `${v ?? 0}%`, fixed: [0, 100] },
    wind: { get: (h) => h.wind, fmt: S },
    humidity: { get: (h) => h.humidity, fmt: (v) => `${v ?? 0}%`, fixed: [0, 100] },
    uv: { get: (h) => h.uv, fmt: (v) => (typeof v === "number" ? v.toFixed(1) : "—"), fixed: [0, 12] },
  }[tab];
  const vals = hours.map(tabCfg.get).filter((v) => typeof v === "number");
  const lo = tabCfg.fixed ? tabCfg.fixed[0] : Math.min(...vals, 0);
  const hi = tabCfg.fixed ? tabCfg.fixed[1] : Math.max(...vals, lo + 1);
  const pct = (v) => 14 + ((Math.max(v ?? lo, lo) - lo) / (hi - lo || 1)) * 80;
  const currentHour = day === w.today ? parseInt((cur.time || "").slice(11, 13), 10) : -1;

  const metrics = [
    [<Thermometer size={16} />, "Feels like", T(cur.apparent_temperature)],
    [<Droplets size={16} />, "Humidity", cur.relative_humidity_2m != null ? `${cur.relative_humidity_2m}%` : "—"],
    [<Wind size={16} />, "Wind", `${S(cur.wind_speed_10m)} ${compass(cur.wind_direction_10m)}`],
    [<Wind size={16} />, "Gusts", S(cur.wind_gusts_10m)],
    [<Gauge size={16} />, "Pressure", cur.pressure_msl != null ? `${Math.round(cur.pressure_msl)} hPa` : "—"],
    [<Cloud size={16} />, "Cloud cover", cur.cloud_cover != null ? `${cur.cloud_cover}%` : "—"],
    [<Umbrella size={16} />, "Rain now", `${cur.precipitation ?? 0} mm`],
    [<Sun size={16} />, "UV (max today)", typeof todayRow.uv === "number" ? todayRow.uv.toFixed(1) : "—"],
    [<Sunrise size={16} />, "Sunrise", timeShort(todayRow.sunrise)],
    [<Sunset size={16} />, "Sunset", timeShort(todayRow.sunset)],
    [<Mountain size={16} />, "Elevation", typeof w.elevation === "number" ? `${Math.round(w.elevation)} m` : "—"],
    [<Leaf size={16} />, "Air quality", airQuality?.aqi != null ? `${airQuality.aqi} · ${aq.label}` : "—"],
  ];

  return (
    <article className={`ws-card ws-weather ${weatherLoading ? "ws-busy" : ""}`}>
      <div className="ws-weather-top">
        <div>
          <p className="ws-eyebrow">⛅ Live weather · {country?.name}</p>
          <div className="ws-now">
            <span className="ws-now-ico">{now.icon}</span>
            <span className="ws-now-t">{T(cur.temperature_2m)}</span>
            <div><p className="ws-now-l">{now.label}</p><p className="ws-dim">H {T(todayRow.max)} · L {T(todayRow.min)}</p></div>
          </div>
          <p className="ws-dim ws-small">📍 {w.lat?.toFixed(2)}°, {w.lng?.toFixed(2)}° · {w.timezone} {w.tzAbbr ? `(${w.tzAbbr})` : ""} · updated {timeShort(cur.time)}</p>
        </div>
        <div className="ws-seg">
          <button className={!imp ? "on" : ""} onClick={() => setUnits("metric")}>°C</button>
          <button className={imp ? "on" : ""} onClick={() => setUnits("imperial")}>°F</button>
        </div>
      </div>

      <div className="ws-metrics">
        {metrics.map(([icon, l, v]) => (
          <div key={l} className={`ws-metric ${l === "Air quality" ? `aq-${aq.tone}` : ""}`}>
            <span>{icon}</span><div><p className="ws-fact-l">{l}</p><p className="ws-fact-v">{v}</p></div>
          </div>
        ))}
      </div>

      <div className="ws-days">
        {w.daily.map((d) => {
          const info = describeWeather(d.code, true);
          return (
            <button key={d.date} className={`ws-day ${day === d.date ? "on" : ""}`} onClick={() => setDay(d.date)}>
              <span className="ws-day-n">{d.date === w.today ? "Today" : weekday(d.date)}</span>
              <span className="ws-day-i" title={info.label}>{info.icon}</span>
              <b>{T(d.max)}</b><small>{T(d.min)}</small>
              {typeof d.pop === "number" && d.pop > 0 && <em>💧{d.pop}%</em>}
            </button>
          );
        })}
      </div>

      <div className="ws-tabs">
        {TABS.map(([id, label]) => <button key={id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      <div className="ws-hours" role="list">
        {hours.map((h) => (
          <div key={h.time} role="listitem" className={`ws-hour ${h.hour === currentHour ? "now" : ""}`}>
            <span className="ws-hour-v">{tabCfg.fmt(tabCfg.get(h))}</span>
            <div className="ws-hour-bar"><i style={{ height: `${pct(tabCfg.get(h))}%` }} /></div>
            <span className="ws-hour-i">{describeWeather(h.code, h.hour >= 6 && h.hour < 19).icon}</span>
            <span className="ws-hour-t">{h.hour === 0 ? "12am" : h.hour < 12 ? `${h.hour}am` : h.hour === 12 ? "12pm" : `${h.hour - 12}pm`}</span>
          </div>
        ))}
      </div>

      {tips.length > 0 && (
        <div className="ws-tips">
          <p className="ws-label"><Eye size={13} /> Travel tips for the week</p>
          <ul>{tips.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      )}
      <p className="ws-credit">Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo.com</a></p>
    </article>
  );
}

export default CountryWeather;





//------------------------------------------------
// import "./styles.css";
// import { useLocation } from "../../hooks/LocationContext";
// import Error from "../UI/Error";
// import LoadingPageSpinner from "../UI/LoadingPageSpinner";
// import { useEffect, useState } from "react";

// function CountryWeather() {
//   const { weatherError, weatherData, isLoading } = useLocation();

//   return (
//     <div className="country-weather">
//       <h4>Country Weather 🌡</h4>
//       {weatherError &&  <Error msg={weatherError} type="small" />}

//       {isLoading ? (
//           <LoadingPageSpinner type="small" msg={`Loading country weather...`} />
//         ) : 
//          weatherData ? <Weather weatherData={weatherData} /> : <LoadingPageSpinner type="small" msg={`Loading country weather...`} /> 
//         }
//     </div>
//   );
// }

// export default CountryWeather;







// function Weather({ weatherData }) {
//   const [todayIndexes, setTodayIndexes] = useState([]);
//   const [todayHourseWeather, setTodayHourseWeather] = useState([]);
//   const [todayWeather, setTodayWeather] = useState([]);
//   const [tab, setTap] = useState(`temperature`);
//   const [todayISO, setTodayISO] = useState(new Date().toISOString().split(`T`)[0]);




//   //if (!weatherData) return;
//   const weatherHourly = weatherData?.hourly;
//   const percentage = weatherData?.hourly_units?.relative_humidity_2 || `%`;
//   const celcius = weatherData?.hourly_units?.apparent_temperature || `°C`;
//   const speed = weatherData?.hourly_units?.windspeed_10m || "km/h";


  


//   useWeatherEffects(
//     setTodayIndexes, 
//     weatherHourly, 
//     todayISO, 
//     todayIndexes, 
//     setTodayHourseWeather, 
//     todayHourseWeather, 
//     setTodayWeather
//   )
//   const [TEMP_DESC, HUMIDITY_DESC, WIND_DESC] = useDescription()
  

  
//   const todayStr = new Date().toISOString().split(`T`)[0];
//   const today = new Date(todayStr);
//   const ONE_DAY = 24 * 60 * 60 * 1000;
//   const next7Days = Array.from({ length: 7 }, (_, i) => {
//     const nextDay = new Date(today.getTime() + i * ONE_DAY);
//     return nextDay.toISOString().split(`T`)[0];
//   });



//   return (
//     <>
//       <div className="weather">
//         <div className="weather--header">

//           <div className="side-1">
//             <p className="now">NOW</p>

//             <div className="temp">
//               {TEMP_DESC[todayWeather.weathercode]?.icon}
//               <p>
//                 {todayWeather.maxTemp}{celcius}
//               </p>
//             </div>

//             <p className="feels-mode">Feels like {todayWeather.feelsLike}{celcius}</p>
//           </div>


//           <div className="side-2">
//             <p className="info">{TEMP_DESC[todayWeather.weathercode]?.label}</p>
//             <p> Humidity: <span>{todayWeather.maxHum}{percentage}</span></p>
//             <p>Wind Speed: <span>{todayWeather.maxSpeed}{speed}</span></p>
//           </div>
//         </div>



//         <div className="weather--tabs">
//           <p className={tab === `temperature` ? `temperature` : ``} onClick={()=> setTap(()=> `temperature`)}>Temperature</p>
//           <p className={tab === `windSpeed` ? `windSpeed` : ``} onClick={()=> setTap(()=> `windSpeed`)}>Wind</p>
//           <p className={tab === `humidity` ? `humidity` : ``} onClick={()=> setTap(()=> `humidity`)}>Humidity</p>
//         </div>



//         <div className="weather--main">
//           {todayHourseWeather.map((today, i) => 

//             <TodayHours 
//               data={today} 
//               key={i} 
//               percentage={percentage}
//               celcius={celcius}
//               speed={speed}
//               icon={TEMP_DESC}
//               tab={tab}
//               HUMIDITY_DESC={HUMIDITY_DESC}
//               WIND_DESC={WIND_DESC}
//              />
             
//              )}
//         </div>
//       </div>


//       <div className="boxes">
//         {next7Days.map((day, i) => (

//           <WeekDays
//             key={i}
//             day={day}
//             setTodayISO={setTodayISO}
//             todayISO={todayISO}
//           />

//         ))}
//       </div>
//     </>
//   );
// }





// function WeekDays({day, setTodayISO, todayISO}) {
//   const isToday = new Date().toISOString().split(`T`)[0] === day;
//   function callFunc() {
//     setTodayISO(prev => (prev === day ? `${day}` : day));
//   }


//   return (
//     <div className={`${todayISO === day ? `today` : ``} box`} onClick={callFunc}>
//       <p>{isToday ? `Today` : new Date(day).toDateString().split(` `)[0]}</p>
//       {/*{icon[todayWeather.weathercode]?.icon}*/}
//       {/*<p>{Math.max(...temperature)}/{Math.min(...temperature)}</p>*/}
//     </div>
//   );
// }





// function TodayHours({data, percentage, celcius, speed, icon, tab, HUMIDITY_DESC, WIND_DESC }) {
//   const tabIs = tab === `temperature` ? celcius : (tab === `humidity` ? percentage : speed)
//   const DESCRIPTION = tab === `humidity` ? HUMIDITY_DESC(data.humidity) : WIND_DESC(data.windSpeed)
//   const currHour = data.hours.slice(0,2);


//   return (
//     <div className="day-weather">
//       <p>{data[tab]}{tabIs}</p>
//       {tab === `temperature` ? `${icon[data.weathercode]?.icon}` : DESCRIPTION.icon}
//       <p>{currHour}{currHour >= 12 ? `PM` : `AM`}</p>
//     </div>
//   );
// }





// function useWeatherEffects(setTodayIndexes, weatherHourly, todayISO, todayIndexes, setTodayHourseWeather, todayHourseWeather, setTodayWeather) {

//   useEffect(
//     function () {
//       setTodayIndexes(() =>
//         weatherHourly?.time
//           .map((t, i) => (t.startsWith(todayISO) ? i : null))
//           .filter((i) => i != null)
//       );
//     },
//     [todayISO, weatherHourly?.time, setTodayIndexes]
//   );


//   useEffect(
//     function () {
//       const data = todayIndexes?.map((i) => ({
//         hours: weatherHourly.time[i]?.split(`T`)[1],
//         temperature: weatherHourly.temperature_2m[i],
//         humidity: weatherHourly.relative_humidity_2m[i],
//         windSpeed: weatherHourly.windspeed_10m[i],
//         weathercode: weatherHourly.weathercode[i],
//         feelsLike: weatherHourly.apparent_temperature[i],
//       }));
    
//       setTodayHourseWeather(data);
//     },
//     [todayIndexes, weatherHourly, setTodayHourseWeather]
//   );


//   useEffect(
//     function () {
//       const temperature = todayHourseWeather.map((temp) => temp.temperature);
//       const humidity = todayHourseWeather.map((hum) => hum.humidity);
//       const windSpeed = todayHourseWeather.map((wind) => wind.windSpeed);
//       const feelsLike = todayHourseWeather.map((feels) => feels.feelsLike);
//       const weathercode = todayHourseWeather.map((code) => code.weathercode);
      
//       const weatherDay = {
//         maxTemp: Math.max(...temperature),
//         maxHum: Math.max(...humidity),
//         maxSpeed: Math.max(...windSpeed),
//         feelsLike: Math.max(...feelsLike),
//         weathercode: Math.max(...weathercode),
//       };

//       setTodayWeather(weatherDay)
//     },
//     [todayHourseWeather, setTodayWeather]
//   );
// }





// function useDescription() {
//     const TEMP_DESC = {
//       0: { label: "Clear sky", icon: "☀️" },
//       1: { label: "Mainly clear", icon: "🌤️" },
//       2: { label: "Partly cloudy", icon: "⛅" },
//       3: { label: "Overcast", icon: "☁️" },
//       45: { label: "Fog", icon: "🌫️" },
//       48: { label: "Depositing rime fog", icon: "🌫️" },
//       51: { label: "Light drizzle", icon: "🌦️" },
//       61: { label: "Rain", icon: "🌧️" },
//       71: { label: "Snow", icon: "❄️" },
//       95: { label: "Thunderstorm", icon: "⛈️" }
//   };


//   const HUMIDITY_DESC = (humidity) => {
//     if (humidity < 30) return { label: "Dry", icon: "🏜️" };
//     if (humidity < 50) return { label: "Comfortable", icon: "🙂" };
//     if (humidity < 70) return { label: "Humid", icon: "💧" };
//     return { label: "Very humid", icon: "💦" };
//   };


//   const WIND_DESC = (speed) => {
//     if (speed < 5) return { label: "Calm", icon: "🍃" };
//     if (speed < 15) return { label: "Breezy", icon: "🌬️" };
//     if (speed < 30) return { label: "Windy", icon: "💨" };
//     return { label: "Strong wind", icon: "🌪️" };
//   };

//   return[TEMP_DESC, HUMIDITY_DESC, WIND_DESC]
// }