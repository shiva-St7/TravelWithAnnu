/* ==========================================================
   JOURNEY DATA – single source of truth.
   Built from the itinerary documents:
   • 10DAYS_KAILASH_YATRA_BY_HELI_EX_LKO.docx
   • 13Days_Lahsa_Itinerary.docx
   To add a new journey later, add one object to `journeys`
   (live) or `comingSoon`. Home and Trips can both read this file.
   ========================================================== */

export const journeys = [
  {
    slug: "kailash-by-helicopter",
    name: "Kailash Mansarovar Yatra by Helicopter",
    short: "By helicopter",
    route: "Lucknow · Nepalgunj · Simikot · Hilsa · Kailash",
    days: 10,
    nights: 9,
    image: "/images/dest-kailash.jpg",
    tagline:
      "The swift route. A helicopter takes you to the border so more of your time is spent at the lake and on the mountain.",
    summary:
      "Drive from Lucknow to Nepalgunj, fly to Simikot and board a 17-minute helicopter flight to Hilsa on the Nepal–Tibet border. From there you reach Lake Mansarovar, complete the three-day Kailash Kora and return by the same route.",
    departures:
      "Fixed departures in May–June and August–September. Private groups of 5 or more can be arranged.",
    peakLabel: "Dolma La · 5,650 m",
    facts: [
      { label: "Duration", value: "10 days · 9 nights" },
      { label: "Starts & ends", value: "Lucknow" },
      { label: "Grading", value: "Moderate to strenuous" },
      { label: "Highest point", value: "5,650 m · Dolma La" },
      { label: "Best time", value: "May – June, August – September" },
      { label: "Meals", value: "Pure vegetarian" },
    ],
    includes: [
      {
        icon: "oxygen",
        text: "Emergency oxygen and an oxy-meter on every journey",
      },
      {
        icon: "flight",
        text: "Helicopter Simikot–Hilsa–Simikot and flights to Simikot",
      },
      {
        icon: "stay",
        text: "4–5★ hotel in Nepalgunj, best available stays in Tibet",
      },
      { icon: "meals", text: "Three pure vegetarian meals every day" },
      {
        icon: "guide",
        text: "English and Hindi speaking guide, Tibetan guide and Sherpa team",
      },
      { icon: "permit", text: "Tibet permits and group visa fees" },
    ],
  },
  {
    slug: "kailash-via-lhasa",
    name: "Kailash Mansarovar Yatra via Lhasa",
    short: "Via Lhasa",
    route: "Kathmandu · Lhasa · Ali · Mansarovar · Kailash",
    days: 13,
    nights: 12,
    image: "/images/dest-mansarovar.jpg",
    tagline:
      "The immersive route. Temples in Kathmandu, the Potala in Lhasa and time to settle into the altitude before the lake.",
    summary:
      "Begin with Pashupatinath and Boudhanath in Kathmandu, then fly past Everest to Lhasa for its palaces and monasteries. A flight to Ali takes you to Lake Mansarovar, a puja and hawan on its shore, and the Kailash Kora.",
    departures:
      "Departures from May to September 2027, with both full-moon and non-full-moon dates.",
    peakLabel: "Dolma La · 5,650 m",
    facts: [
      { label: "Duration", value: "13 days · 12 nights" },
      { label: "Starts & ends", value: "Kathmandu" },
      { label: "Route", value: "Kathmandu · Lhasa · Ali" },
      { label: "Highest point", value: "5,650 m · Dolma La" },
      { label: "Departures", value: "May – September 2027" },
      { label: "Meals", value: "Pure vegetarian" },
    ],
    includes: [
      {
        icon: "oxygen",
        text: "Oxygen cylinder, mask and regulator, plus first aid with Diamox",
      },
      { icon: "flight", text: "Flights Kathmandu–Lhasa–Ali–Lhasa–Kathmandu" },
      { icon: "stay", text: "All hotels and guesthouses during the tour" },
      {
        icon: "meals",
        text: "Pure vegetarian lunch and dinner with a Nepali cook",
      },
      {
        icon: "guide",
        text: "English-speaking Tibetan guide and a Nepali team leader",
      },
      { icon: "permit", text: "Mount Kailash travel and road permits" },
    ],
  },
];

/* ---------- Day by day ----------
   alt   = the day's key high point (used for the altitude chart)
   sleep = overnight altitude (defaults to alt)               */
const heliDays = [
  {
    title: "Drive to Nepalgunj",
    place: "Lucknow → Nepalgunj",
    alt: 88,
    meals: "D",
    note: "A scenic 190 km drive to the Indo-Nepal border town. Check in, unwind and attend a short orientation on the journey ahead.",
  },
  {
    title: "Fly to Simikot",
    place: "Simikot",
    alt: 2910,
    meals: "B · L · D",
    note: "A 45-minute flight to Simikot, the gateway to remote Humla. The rest of the day is for acclimatising.",
  },
  {
    title: "Fly to Hilsa and cross into Tibet",
    place: "Hilsa → Purang",
    alt: 3900,
    meals: "B · L · D",
    note: "A 17-minute helicopter ride to Hilsa, a walk across the Friendship Bridge, immigration, then a short drive to Purang.",
  },
  {
    title: "Lake Mansarovar",
    place: "Mansarovar",
    alt: 4600,
    meals: "B · L · D",
    note: "Cross the Tibetan plateau to one of Asia\u2019s holiest lakes. Time for rituals, meditation or simply stillness.",
  },
  {
    title: "Drive to Darchen",
    place: "Darchen",
    alt: 4575,
    meals: "B · L · D",
    note: "A morning by the lake with rituals and an optional holy bath, then on to Darchen, the base for the Kailash Kora.",
  },
  {
    title: "Kora begins",
    place: "Tarboche → Dira Puk",
    alt: 4920,
    meals: "B · L · D",
    note: "Visit Yama Dwar and walk five to six hours to Dira Puk, with the north face of Mount Kailash rising above you.",
  },
  {
    title: "Dolma La Pass",
    place: "Dira Puk → Zutul Puk",
    alt: 5650,
    sleep: 4790,
    meals: "B · L · D",
    note: "The most challenging and rewarding day. Climb to 5,650 m, descend past Gauri Kund and reach Zutul Puk. Allow 6 to 9 hours.",
  },
  {
    title: "Kora complete",
    place: "Chongdo → Purang",
    alt: 4790,
    sleep: 3500,
    meals: "B · L · D",
    note: "A short trek to Chongdo ends the Kora. Vehicles take you back towards Purang for a well-earned rest.",
  },
  {
    title: "Return to Nepalgunj",
    place: "Hilsa → Simikot → Nepalgunj",
    alt: 3640,
    sleep: 88,
    meals: "D",
    note: "Helicopter to Simikot and a connecting flight to Nepalgunj, then a completion certificate ceremony and farewell dinner with cultural performances.",
  },
  {
    title: "Drive to Lucknow",
    place: "Nepalgunj → Lucknow",
    alt: 88,
    meals: "B",
    note: "Breakfast at the hotel, then the drive back to Lucknow, completing your journey to Kailash and Mansarovar.",
  },
];

const lhasaDays = [
  {
    title: "Arrive in Kathmandu",
    place: "Kathmandu",
    alt: 1350,
    meals: "B · L · D",
    note: "Meet our representative, transfer to your hotel and join an evening briefing on the itinerary and formalities.",
  },
  {
    title: "Kathmandu temples",
    place: "Kathmandu",
    alt: 1350,
    meals: "B · L · D",
    note: "Pashupatinath Temple with puja and homa, Guheshwori Shaktipeeth, Jal Narayan and the Boudhanath Stupa.",
  },
  {
    title: "Fly to Lhasa",
    place: "Lhasa",
    alt: 3650,
    meals: "B · L · D",
    note: "A trans-Himalayan flight past Everest and Kanchenjunga. Rest for the remainder of the day to ease into the altitude.",
  },
  {
    title: "Potala Palace",
    place: "Lhasa",
    alt: 3650,
    meals: "B · L · D",
    note: "The Potala Palace, Norbulingka summer palace and the Tibet Traditional Hospital.",
  },
  {
    title: "Monasteries of Lhasa",
    place: "Lhasa",
    alt: 3650,
    meals: "B · L · D",
    note: "Drepung and Sera monasteries, the Jokhang Temple and a walk through Barkhor Bazaar.",
  },
  {
    title: "Fly to Ali, reach Mansarovar",
    place: "Ali → Mansarovar",
    alt: 4575,
    meals: "B · L · D",
    note: "A morning flight to Ali Gunsa, then a three-hour drive to Lake Mansarovar for the night.",
  },
  {
    title: "Puja at the lake",
    place: "Mansarovar → Darchen",
    alt: 4575,
    meals: "B · L · D",
    note: "A holy bath, then puja and hawan on the shore. Drive half an hour to Darchen, the gateway to Mount Kailash.",
  },
  {
    title: "Kora begins",
    place: "Yama Dwar → Dirapuk",
    alt: 4900,
    meals: "B · L · D",
    note: "Trek 12 km to Dirapuk in five to six hours, with yaks carrying luggage and a close view of Kailash\u2019s north face.",
  },
  {
    title: "Dolma La Pass",
    place: "Dirapuk → Juthulpuk",
    alt: 5650,
    sleep: 4760,
    meals: "B · L · D",
    note: "The toughest day, about 22 km over Dolma La at 5,650 m and down past Gauri Kund. Start before dawn.",
  },
  {
    title: "Kora complete",
    place: "Darchen → Ali",
    alt: 4760,
    sleep: 4274,
    meals: "B · L · D",
    note: "A three-hour walk back to Darchen, then a drive of about three hours to Ali Gunsa airport.",
  },
  {
    title: "Fly back to Lhasa",
    place: "Lhasa",
    alt: 4274,
    sleep: 3650,
    meals: "B · L · D",
    note: "Fly from Ali to Gonggar airport and transfer to your hotel in Lhasa.",
  },
  {
    title: "Fly to Kathmandu",
    place: "Kathmandu",
    alt: 3650,
    sleep: 1350,
    meals: "B · L · D",
    note: "Drive to Gonggar airport and fly to Kathmandu. The afternoon is free.",
  },
  {
    title: "Departure",
    place: "Kathmandu",
    alt: 1350,
    meals: "Farewell",
    note: "Transfer to Tribhuvan International Airport for your onward flight, with warm farewells from your team.",
  },
];

journeys[0].itinerary = heliDays.map((d, i) => ({
  day: i + 1,
  sleep: d.alt,
  ...d,
}));
journeys[1].itinerary = lhasaDays.map((d, i) => ({
  day: i + 1,
  sleep: d.alt,
  ...d,
}));

/* ---------- Not live yet ---------- */
export const comingSoon = [
  {
    slug: "ladakh",
    name: "Ladakh",
    region: "Union Territory, India",
    line: "Monasteries, high passes and endless blue sky.",
    image: "/images/dest-ladakh.jpg",
  },
  {
    slug: "spiti-valley",
    name: "Spiti Valley",
    region: "Himachal Pradesh",
    line: "A cold desert of villages that time forgot.",
    image: "/images/dest-spiti.jpg",
  },
  {
    slug: "valley-of-flowers",
    name: "Valley of Flowers",
    region: "Uttarakhand",
    line: "A monsoon meadow in full, gentle bloom.",
    image: "/images/dest-valley-of-flowers.jpg",
  },
];

/* ---------- Hero strip & figures ---------- */
export const heroFacts = [
  { value: "5,650 m", label: "Dolma La, the highest point" },
  { value: "10 or 13 days", label: "Two routes to choose from" },
  { value: "Oxygen on call", label: "Emergency oxygen on both routes" },
  { value: "Pure vegetarian", label: "Every meal, every day" },
];

export const keyFigures = [
  { to: 5650, suffix: " m", label: "Dolma La, the highest point of the Kora" },
  { to: 53, suffix: " km", label: "Kora circuit around Mount Kailash" },
  { to: 10, suffix: " days", label: "Shortest route, by helicopter" },
  { to: 4, suffix: "", label: "Faiths that revere Mount Kailash" },
];

export const places = [
  "Pashupatinath",
  "Boudhanath Stupa",
  "Potala Palace",
  "Jokhang Temple",
  "Lake Mansarovar",
  "Darchen",
  "Yama Dwar",
  "Dirapuk",
  "Dolma La Pass",
  "Gauri Kund",
  "Zutul Puk",
  "Mount Kailash",
];

export const faqs = [
  {
    q: "How demanding is the Kailash Kora?",
    a: "The Kora takes three days. The second day is the hardest: you cross Dolma La at 5,650 m and walk for roughly 6 to 10 hours depending on pace. The helicopter route is graded moderate to strenuous. On the Lhasa route, horses and porters can be arranged for the Kora.",
  },
  {
    q: "What if someone cannot complete the Kora?",
    a: "On the Lhasa route, travellers who prefer not to do the Parikrama can return from Yama Dwar after a close darshan of Mount Kailash and wait in Darchen for the group.",
  },
  {
    q: "What medical and oxygen support is there?",
    a: "Both routes carry emergency oxygen. The helicopter route adds an oxy-meter, and the Lhasa route carries a first-aid kit with Diamox. We still recommend a personal medical kit and a conversation with your doctor before you travel.",
  },
  {
    q: "What should I bring?",
    a: "Warm layers, waterproof hiking boots, sun protection, gloves, a flashlight and your prescription medicines. We supply a duffel bag and day bag, plus a jacket, rain gear and cap, so you can travel light. A full packing list comes with your booking.",
  },
  {
    q: "When do the journeys run?",
    a: "The helicopter route runs in May–June and August–September. The Lhasa route has departures from May to September 2027, including full-moon and non-full-moon dates. Contact us for the exact dates.",
  },
  {
    q: "What is not included?",
    a: "On the Lhasa route, international flights, Nepal visa fee, travel insurance, rescue and evacuation, personal expenses, bottled drinks and staff tips are not included. We strongly advise travel insurance for every traveller.",
  },
];
