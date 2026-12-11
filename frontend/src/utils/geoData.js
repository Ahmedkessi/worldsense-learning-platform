// src/utils/geoData.js — static data: featured countries, quiz pools, video categories, tags, badges

export const FEATURED = [
  { n: "Egypt", c: "EG", r: "Africa" }, { n: "Morocco", c: "MA", r: "Africa" }, { n: "Kenya", c: "KE", r: "Africa" },
  { n: "South Africa", c: "ZA", r: "Africa" }, { n: "Somalia", c: "SO", r: "Africa" }, { n: "Ethiopia", c: "ET", r: "Africa" },
  { n: "Nigeria", c: "NG", r: "Africa" }, { n: "Ghana", c: "GH", r: "Africa" }, { n: "Tanzania", c: "TZ", r: "Africa" },
  { n: "Senegal", c: "SN", r: "Africa" },
  { n: "United States", c: "US", r: "Americas" }, { n: "Canada", c: "CA", r: "Americas" }, { n: "Mexico", c: "MX", r: "Americas" },
  { n: "Brazil", c: "BR", r: "Americas" }, { n: "Argentina", c: "AR", r: "Americas" }, { n: "Peru", c: "PE", r: "Americas" },
  { n: "Colombia", c: "CO", r: "Americas" }, { n: "Chile", c: "CL", r: "Americas" }, { n: "Cuba", c: "CU", r: "Americas" },
  { n: "Jamaica", c: "JM", r: "Americas" },
  { n: "Japan", c: "JP", r: "Asia" }, { n: "China", c: "CN", r: "Asia" }, { n: "India", c: "IN", r: "Asia" },
  { n: "Türkiye", c: "TR", r: "Asia" }, { n: "Saudi Arabia", c: "SA", r: "Asia" }, { n: "United Arab Emirates", c: "AE", r: "Asia" },
  { n: "Thailand", c: "TH", r: "Asia" }, { n: "Vietnam", c: "VN", r: "Asia" }, { n: "South Korea", c: "KR", r: "Asia" },
  { n: "Indonesia", c: "ID", r: "Asia" }, { n: "Malaysia", c: "MY", r: "Asia" }, { n: "Nepal", c: "NP", r: "Asia" },
  { n: "Pakistan", c: "PK", r: "Asia" }, { n: "Qatar", c: "QA", r: "Asia" },
  { n: "France", c: "FR", r: "Europe" }, { n: "Italy", c: "IT", r: "Europe" }, { n: "Spain", c: "ES", r: "Europe" },
  { n: "Germany", c: "DE", r: "Europe" }, { n: "United Kingdom", c: "GB", r: "Europe" }, { n: "Greece", c: "GR", r: "Europe" },
  { n: "Norway", c: "NO", r: "Europe" }, { n: "Switzerland", c: "CH", r: "Europe" }, { n: "Portugal", c: "PT", r: "Europe" },
  { n: "Iceland", c: "IS", r: "Europe" }, { n: "Netherlands", c: "NL", r: "Europe" },
  { n: "Australia", c: "AU", r: "Oceania" }, { n: "New Zealand", c: "NZ", r: "Oceania" }, { n: "Fiji", c: "FJ", r: "Oceania" },
];
export const REGIONS = ["Africa", "Americas", "Asia", "Europe", "Oceania"];

export const CAPITAL_POOL = ["Paris","Tokyo","Cairo","Nairobi","Lima","Ottawa","Canberra","Oslo","Ankara","Hanoi","Bogotá","Accra","Rabat","Madrid","Athens","Brasília","Santiago","Seoul","Doha","Lisbon","Dakar","Kathmandu","Wellington","Reykjavík","Bern","Havana","Islamabad","Addis Ababa","Mogadishu","Riyadh"];
export const LANG_POOL = ["Arabic","French","Spanish","Portuguese","German","Italian","Russian","Mandarin Chinese","Japanese","Korean","Hindi","Swahili","Turkish","Persian","Thai","Vietnamese","Greek","Dutch","Somali","Amharic"];
export const CONTINENTS = ["Africa","Asia","Europe","North America","South America","Oceania","Antarctica"];

// id is sent to the backend as ?category=<id>; q is a plain-language hint.
export const VIDEO_CATEGORIES = [
  { id: "travel", label: "Travel Guide", emoji: "🧭", q: "travel guide" },
  { id: "news", label: "News", emoji: "📰", q: "news today" },
  { id: "lifestyle", label: "Lifestyle", emoji: "🏡", q: "lifestyle daily life" },
  { id: "people", label: "People", emoji: "🧑‍🤝‍🧑", q: "people street interviews" },
  { id: "food", label: "Food", emoji: "🍜", q: "street food" },
  { id: "culture", label: "Culture", emoji: "🎭", q: "culture traditions" },
  { id: "history", label: "History", emoji: "🏛️", q: "history documentary" },
  { id: "nature", label: "Nature", emoji: "🏞️", q: "nature landscapes" },
  { id: "animals", label: "Animals", emoji: "🦁", q: "wildlife animals" },
  { id: "songs", label: "Songs", emoji: "🎵", q: "popular songs music" },
  { id: "football", label: "Football", emoji: "⚽", q: "football highlights" },
  { id: "games", label: "Games", emoji: "🎮", q: "games" },
];

export const TAGS = ["Beach","Food","History","Nature","Adventure","City","Culture","Nightlife","Wildlife","Budget","Luxury","Family","Romantic","Photography"];
export const PLANS = [
  { id: "soon", label: "This year" },
  { id: "mid", label: "In 1–2 years" },
  { id: "someday", label: "Someday" },
];
export const BUDGETS = [
  { id: "$", label: "$ Budget" },
  { id: "$$", label: "$$ Mid-range" },
  { id: "$$$", label: "$$$ Luxury" },
];

export const WORLD_COUNTRIES = 195; // UN members + observers, used for progress bars
export const WORLD_POPULATION = 8.1e9;

export const BADGES = [
  { id: "first", icon: "🧭", title: "First Step", desc: "Explore your first country", test: (s) => Object.keys(s.explored).length >= 1 },
  { id: "five", icon: "🌍", title: "Globe Trotter", desc: "Explore 5 countries", test: (s) => Object.keys(s.explored).length >= 5 },
  { id: "fifteen", icon: "🚀", title: "World Wanderer", desc: "Explore 15 countries", test: (s) => Object.keys(s.explored).length >= 15 },
  { id: "weather", icon: "⛅", title: "Weather Watcher", desc: "Check the weather 5 times", test: (s) => s.weather >= 5 },
  { id: "cinephile", icon: "🎬", title: "Cinephile", desc: "Watch 5 videos", test: (s) => s.videos >= 5 },
  { id: "photo", icon: "📸", title: "Photographer", desc: "Open 5 photos", test: (s) => s.gallery >= 5 },
  { id: "quizzer", icon: "🧠", title: "Geo Brain", desc: "Finish 3 Geo Challenges", test: (s) => s.challenges >= 3 },
  { id: "collector", icon: "⭐", title: "Collector", desc: "Save 3 countries", test: (s) => s.saves >= 3 },
  { id: "streak3", icon: "🔥", title: "On Fire", desc: "Reach a 3-day streak", test: (s) => s.best >= 3 },
];
