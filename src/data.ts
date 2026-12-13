export const maps = "https://maps.app.goo.gl/3DeP7gFxg9dNKkLC6";
export const site = "https://thestrat.com";
export const directions =
  "https://www.google.com/maps/dir/?api=1&destination=36.1475119,-115.1565537";
export const phone = "tel:+18009986937";
export const photos = {
  exterior: "The STRAT Hotel, Casino & Tower",
  stay: "Elevate King",
  casino: "Casino floor",
  tower: "Observation tower",
  dining: "Dining above Las Vegas",
  king: "Elevate King interior",
  steak: "Top of the World",
  visit: "Inside The STRAT",
};
export type Photo = keyof typeof photos;
export const pages = [
  {
    id: "stay",
    nav: "Stay",
    title: "Rooms",
    intro:
      "Settle in at the north end of the Las Vegas Strip. Choose one king bed or two queens, then check the hotel’s booking site for the rooms available on your dates.",
    details: [
      [
        "Elevate King",
        "Take a look inside a king room in the gallery. For a shared stay, look for two queen beds when you compare rooms.",
      ],
      [
        "At the hotel",
        "Free Wi-Fi, room service and air conditioning. Take a swim in the rooftop pool or visit the fitness center.",
      ],
      [
        "Arrival and departure",
        "Check in from 3:00 PM and check out by 11:00 AM. Paid parking is available.",
      ],
    ],
    action: "Check availability",
  },
  {
    id: "casino",
    nav: "Casino",
    title: "Casino",
    intro:
      "Explore 80,000 square feet of casino floor, from rows of slot machines to live table games.",
    details: [
      [
        "Table games",
        "See the current game selection on The STRAT’s table games page before taking a seat.",
      ],
      [
        "Slots",
        "Prefer to play at your own pace? Explore the slot machines on the casino floor.",
      ],
      [
        "Plan your play",
        "Set a time and spending limit before you play. Contact the hotel for current table availability and limits.",
      ],
    ],
    action: "View table games",
    link: "/casino/gaming/table-games",
  },
  {
    id: "tower",
    nav: "Tower",
    title: "The Tower",
    intro:
      "Look out over Las Vegas from the STRAT SkyPod. The observation tower rises 1,149 feet above the north end of the Strip.",
    details: [
      [
        "Observation decks",
        "Take in the city from above. Check the tower page for current admission, opening hours and tickets.",
      ],
      [
        "SkyJump",
        "For a different perspective on the tower, ask the hotel about SkyJump and thrill rides before your visit.",
      ],
      [
        "Top of the World",
        "Pair the view with dinner at Top of the World steakhouse. Find the reservation link on the dining page.",
      ],
    ],
    action: "Observation decks",
    link: "/attractions/tower/observation-decks",
  },
  {
    id: "dining",
    nav: "Dining",
    title: "Dining",
    intro:
      "Choose a casual stop at STRAT Café or make a dinner reservation above the Strip at Top of the World.",
    details: [
      [
        "Top of the World",
        "Plan a steakhouse dinner with views of Las Vegas. Select your date and party size on the restaurant’s reservation page.",
      ],
      [
        "STRAT Café",
        "For a more casual meal, visit the hotel’s diner. Call ahead for the latest café hours.",
      ],
      [
        "In your room",
        "Staying at the hotel? Ask about room service for a meal in your room.",
      ],
    ],
    action: "Reserve Top of the World",
    link: "/restaurants/top-of-the-world/reserve/search?st=1",
  },
] as const;
export const nav = [
  ...pages,
  { id: "gallery", nav: "Gallery" },
  { id: "visit", nav: "Plan Your Visit" },
];
