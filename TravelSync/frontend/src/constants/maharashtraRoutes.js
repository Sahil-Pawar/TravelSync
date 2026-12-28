// ============================================================================
// 🌄 MAHARASHTRA SCENIC EXPEDITION CORRIDORS & REAL-WORLD 4K FOOTAGE
// Dynamically cycles every visit & changes daily for an authentic living experience.
// ============================================================================

export const MAHARASHTRA_ROUTES = [
  {
    id: "lonavala_ghats",
    name: "Lonavala & Sahyadri Western Ghats",
    marathi: "लोणावळा – सह्याद्री घाट",
    tagline: "Monsoon Valleys, Tiger's Leap & Karla Canyon Pass",
    badge: "🏔️ Sahyadri Western Ghats",
    elevation: "14m ➔ 624m",
    coords: "18.7557° N, 73.4091° E",
    corridorName: "NH 48 Sahyadri Trans-Corridor",
    dayLabel: "Monday & Friday Expedition",
    videoUrl: "/videos/highway-day.webm",
    terrain: "Lush Ghats & Canyon Curves",
    speed: "95 km/h",
    distance: "94 KM",
    weather: "24°C • Clear Valley View",
  },
  {
    id: "mahabaleshwar_hills",
    name: "Mahabaleshwar Highlands & Strawberry Valleys",
    marathi: "महाबळेश्वर – पाचगणी",
    tagline: "Misty Alpine Passes, Arthur's Seat & Venna Lake",
    badge: "🍓 Hill Queen of Maharashtra",
    elevation: "620m ➔ 1,438m",
    coords: "17.9237° N, 73.6586° E",
    corridorName: "Wai — Mahabaleshwar Mountain Highway",
    dayLabel: "Tuesday & Saturday Expedition",
    videoUrl: "/videos/highway-mountain.webm",
    terrain: "Alpine Hairpin Passes",
    speed: "65 km/h",
    distance: "128 KM",
    weather: "19°C • Misty Peaks",
  },
  {
    id: "alibaug_konkan",
    name: "Alibaug & Konkan Marine Highway",
    marathi: "अलिबाग – कोकण सागरी महामार्ग",
    tagline: "Golden Sands, Murud Janjira Fort & Coastal Breezes",
    badge: "🌊 Konkan Marine Coast",
    elevation: "5m ➔ 85m",
    coords: "18.6414° N, 72.8722° E",
    corridorName: "Sagari Mahamarg Marine Route",
    dayLabel: "Wednesday & Sunday Expedition",
    videoUrl: "/videos/highway-coastal.webm",
    terrain: "Arabian Sea Coastline",
    speed: "80 km/h",
    distance: "340 KM",
    weather: "28°C • Coastal Breeze",
  },
  {
    id: "mumbai_pune_night",
    name: "Mumbai — Pune Cyber Expressway",
    marathi: "मुंबई – पुणे द्रुतगती महामार्ग",
    tagline: "High-Speed Scenic Expressway Night Transit & Bhor Illuminations",
    badge: "✨ Mumbai ⇄ Pune Expressway",
    elevation: "560m ➔ 920m",
    coords: "18.5204° N, 73.8567° E",
    corridorName: "Yashwantrao Chavan Express Corridor",
    dayLabel: "Thursday Special Transit",
    videoUrl: "/videos/highway-night.webm",
    terrain: "High-Speed Night Tollway",
    speed: "120 km/h",
    distance: "210 KM",
    weather: "18°C • Express Speed",
  },
];

/**
 * Returns a dynamically rotating index so that:
 * 1) It has a daily base rotation based on day-of-week.
 * 2) EVERY SINGLE TIME the user opens or refreshes the page, it changes to the NEXT route.
 * 3) No manual option buttons required.
 */
export const getDynamicRouteIndex = (listLength = MAHARASHTRA_ROUTES.length) => {
  try {
    const key = "travelsync_route_visit_counter";
    const current = parseInt(sessionStorage.getItem(key) || "0", 10);
    sessionStorage.setItem(key, (current + 1).toString());
    const dayOffset = new Date().getDay();
    return (dayOffset + current) % listLength;
  } catch {
    return Math.floor(Math.random() * listLength);
  }
};
