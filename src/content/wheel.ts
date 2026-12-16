/**
 * The Wheel of History — the circular collection on the home page.
 *
 * Images are built by scripts/dev/build-wheel-images.mjs into
 * public/images/wheel-of-history/ (ring thumbnail, phone and fullscreen sizes).
 * Every third-party image carries the credit its licence requires; the full list,
 * with sources and modifications, is in docs/wheel-of-history-credits.md and on
 * /image-credits.
 */

export type RingKey = "outer" | "middle" | "inner";

export type Credit = {
  /** Who made it, as the source credits them. */
  author: string;
  /** e.g. "CC BY-SA 4.0", "Public domain". */
  license: string;
  licenseUrl?: string;
  /** Where the original came from. */
  source: string;
  sourceUrl?: string;
};

export type WheelItem = {
  slug: string;
  ring: RingKey;
  title: string;
  place: string;
  story: string;
  alt: string;
  credit: Credit;
  /** Pixel size of the fullscreen image, to reserve its space. */
  size: [number, number];
};

const CC_BY_SA_3 = { license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/" };
const CC_BY_SA_4 = { license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" };
const PD = { license: "Public domain" };
const MET = { license: "Public domain (The Met Open Access, CC0)", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" };
const commons = (file: string) => ({ source: "Wikimedia Commons", sourceUrl: `https://commons.wikimedia.org/wiki/File:${file}` });
const ETIHASAM: Credit = { author: "Etihasam", license: "© Etihasam", source: "Etihasam original footage" };

export const wheel = {
  eyebrow: "The Etihasam Collection",
  title: "The Legacy of Mewar",
  body: "A journey through courage, culture and time.",
  cta: "Explore the Legacy",
  centre: {
    label: "Maharana Pratap on Chetak",
    alt: "Maharana Pratap in armour and saffron turban, mounted on Chetak with the Bhagwa flag, turning slowly",
  },
  rings: {
    outer: { name: "The Land of Mewar" },
    middle: { name: "The Royal Legacy" },
    inner: { name: "The Etihasam Experience" },
  } satisfies Record<RingKey, { name: string }>,
};

export const wheelItems: WheelItem[] = [
  // ---- Outer ring — The Land of Mewar ------------------------------------
  {
    slug: "kumbhalgarh-fort",
    ring: "outer",
    title: "The Walls of Kumbhalgarh",
    place: "Kumbhalgarh, Rajsamand",
    story:
      "Raised by Rana Kumbha in the fifteenth century, the walls of Kumbhalgarh run for about 36 kilometres across the Aravalli hills. Within them, in 1540, Maharana Pratap was born. The fort is part of the Hill Forts of Rajasthan, a UNESCO World Heritage Site.",
    alt: "The long bastioned walls of Kumbhalgarh climbing a dry hillside towards the palace at the summit",
    credit: { author: "Ingo Mehling", ...CC_BY_SA_3, ...commons("Kumbhalgarh_Walls.jpg") },
    size: [2400, 612],
  },
  {
    slug: "kumbhalgarh-aerial",
    ring: "outer",
    title: "A Fortress in the Hills",
    place: "Kumbhalgarh, Rajsamand",
    story:
      "Seen from above, Kumbhalgarh's ramparts trace the ridgelines, enclosing palaces, temples and fields. Its height and the folds of the Aravallis made it one of Mewar's safest refuges.",
    alt: "Aerial view of Kumbhalgarh's ramparts following the ridges of green hills",
    credit: { author: "Heman kumar meena", ...CC_BY_SA_3, ...commons("Aerial_view_of_Kumbhalgarh.jpg") },
    size: [2400, 1351],
  },
  {
    slug: "kumbhalgarh-chaugan-pol",
    ring: "outer",
    title: "The Gates of Kumbhalgarh",
    place: "Chaugan Pol, Kumbhalgarh",
    story:
      "The climb into Kumbhalgarh passes through a sequence of fortified gates, each guarded by heavy bastions — an approach built to slow any army that reached the hills.",
    alt: "A rounded stone bastion beside Chaugan Pol at Kumbhalgarh under a deep blue sky",
    credit: { author: "Sharvarism", ...CC_BY_SA_4, ...commons("Chaugan_Pol_with_the_Bastion.jpg") },
    size: [2400, 1600],
  },
  {
    slug: "aravalli-fog",
    ring: "outer",
    title: "The Aravallis in Mist",
    place: "Aravalli hills, Mewar",
    story:
      "The Aravalli range, among the oldest mountain ranges on Earth, gave Mewar its natural defences. Its passes and forests sheltered Maharana Pratap through the long years of resistance after Haldighati.",
    alt: "Kumbhalgarh's walls fading into thick fog on an Aravalli ridge",
    credit: {
      author: "McKay Savage",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
      ...commons("India_-_Udaipur_-_023_-_Kumbhalgarh_Fortress_in_the_fog_(1038701014).jpg"),
    },
    size: [2400, 1800],
  },
  {
    slug: "haldighati",
    ring: "outer",
    title: "Haldighati",
    place: "Haldighati pass, near Khamnor",
    story:
      "This narrow pass takes its name from its turmeric-yellow earth — haldi. On 18 June 1576, Maharana Pratap's forces met the Mughal army led by Raja Man Singh of Amber here.",
    alt: "A cut in the hillside at Haldighati showing the pass's yellow, turmeric-coloured soil",
    credit: { author: "Venkatarangan", ...CC_BY_SA_4, ...commons("Turmeric_colour_soil_in_Haldigthati_.jpg") },
    size: [2400, 1350],
  },
  {
    slug: "haldighati-deepanjali",
    ring: "outer",
    title: "Lamps at Haldighati",
    place: "Haldighati",
    story: "Lamps lit at Haldighati during the Deepanjali Mahotsav, a festival of remembrance held in the pass.",
    alt: "Visitors lighting lamps beside a stone memorial pavilion at Haldighati",
    credit: { author: "Rajsamand", ...CC_BY_SA_4, ...commons("Haldighati_Deepanjali_Mahotsav.jpg") },
    size: [2400, 1106],
  },
  {
    slug: "chittorgarh-vijay-stambha",
    ring: "outer",
    title: "Vijay Stambha, Chittorgarh",
    place: "Chittorgarh Fort",
    story:
      "Rana Kumbha raised this nine-storey Tower of Victory in the fifteenth century to mark his victory over the Sultan of Malwa. Its surfaces are carved with deities from base to summit.",
    alt: "The Vijay Stambha tower rising above the trees and ruins of Chittorgarh Fort",
    credit: { author: "Daniel Villafruela", ...CC_BY_SA_3, ...commons("Chittorgarh-Rana_Kumbha_Palace-10-Vijay_Stambha-20131014.jpg") },
    size: [2400, 1600],
  },
  {
    slug: "chittorgarh-kumbha-palace",
    ring: "outer",
    title: "Rana Kumbha's Palace",
    place: "Chittorgarh Fort",
    story:
      "Chittorgarh was the capital of Mewar for centuries. After the siege of 1567–68 the court moved to Udaipur, but the ruins of Rana Kumbha's palace still stand on the hill.",
    alt: "The weathered stone palace of Rana Kumbha at Chittorgarh",
    credit: { author: "Daniel Villafruela", ...CC_BY_SA_3, ...commons("Chittorgarh-Rana_Kumbha_Palace-01-20131014.jpg") },
    size: [2400, 1600],
  },
  {
    slug: "udaipur-city-palace",
    ring: "outer",
    title: "City Palace, Udaipur",
    place: "Udaipur",
    story:
      "Maharana Udai Singh II, Maharana Pratap's father, founded Udaipur in 1559 and began its City Palace above Lake Pichola. Generations of his successors extended it into the complex that stands today.",
    alt: "The cream towers and balconies of the City Palace, Udaipur, against a blue sky",
    credit: { author: "Antoine Taveneaux", ...CC_BY_SA_3, ...commons("City_Palace_(Udaipur)_03.jpg") },
    size: [2400, 1606],
  },
  {
    slug: "bhagwa-of-mewar",
    ring: "outer",
    title: "The Bhagwa of Mewar",
    place: "From The Legacy of Maharana",
    story:
      "Saffron banners above a camp in the hills of Mewar — a scene from The Legacy of Maharana, the world visitors step into through the headset.",
    alt: "Saffron flags flying over a camp with horses in the golden hills of Mewar",
    credit: { ...ETIHASAM, source: "The Legacy of Maharana film" },
    size: [1920, 1080],
  },

  // ---- Middle ring — The Royal Legacy ------------------------------------
  {
    slug: "maharana-chetak",
    ring: "middle",
    title: "Maharana Pratap and Chetak",
    place: "Statue",
    story: "A statue of Maharana Pratap astride Chetak, the horse remembered for carrying him from the field at Haldighati.",
    alt: "A dark bronze statue of Maharana Pratap on a rearing horse, on a stone plinth",
    credit: { author: "Murtaza Balaiyawala", ...CC_BY_SA_4, ...commons("Statue_of_Maharana_Pratap.jpg") },
    size: [1350, 2400],
  },
  {
    slug: "maharana-portrait",
    ring: "middle",
    title: "Portrait of Maharana Pratap",
    place: "Mewar miniature, about 1880",
    story: "A Mewar miniature of Maharana Pratap Singh holding a spear, painted around 1880 after an older work.",
    alt: "Miniature painting of Maharana Pratap standing with a spear against a green ground",
    credit: {
      author: "Unknown Mewar artist",
      ...PD,
      ...commons("Miniature_painting_of_Maharana_Pratap_Singh_of_Mewar_State,_after_an_older_work,_ca.1880.jpg"),
    },
    size: [1719, 2110],
  },
  {
    slug: "maharana-riding-chetak",
    ring: "middle",
    title: "Riding Chetak",
    place: "Painted by Ghasi, 1829",
    story: "Maharana Pratap in armour, riding his favourite horse Chetak with attendants — painted in 1829 by Ghasi, an artist of the Mewar court.",
    alt: "Painting of Maharana Pratap in armour on a white horse, attendants walking beside him",
    credit: {
      author: "Ghasi, court artist of Mewar",
      ...PD,
      ...commons(
        "Maharana_Pratap_Singh_of_Mewar_State_in_armour_out_riding_his_favourite_horse_Chetak_accompanied_by_attendants,_by_the_court_artist_Ghasi,_1829.jpg",
      ),
    },
    size: [1726, 2400],
  },
  {
    slug: "battle-of-haldighati",
    ring: "middle",
    title: "The Battle of Haldighati",
    place: "Painted by Chokha, 1822",
    story:
      "The Mewar court artist Chokha painted the battle in 1822, nearly two and a half centuries after it was fought, filling the pass with horsemen, elephants and banners.",
    alt: "Painting of the Battle of Haldighati crowded with horsemen and war elephants",
    credit: { author: "Chokha", ...PD, ...commons("The_Battle_of_Haldighati_by_Chokha.jpg") },
    size: [2400, 1649],
  },
  {
    slug: "chetak-samadhi",
    ring: "middle",
    title: "Chetak's Memorial",
    place: "Near Haldighati",
    story: "This memorial near Haldighati marks the place where Chetak, wounded in the battle, is said to have fallen after carrying the Maharana to safety.",
    alt: "A stone memorial with an inscribed plaque beneath trees at Chetak's samadhi",
    credit: { author: "Ashwinushenoy", ...CC_BY_SA_3, ...commons("Chetak_Samadhi.jpg") },
    size: [2400, 1800],
  },
  {
    slug: "mewar-procession",
    ring: "middle",
    title: "A Royal Procession",
    place: "Mewar, about 1745",
    story: "Maharana Jagat Singh II of Mewar in procession, painted around 1745 — the ceremony of the Mewar court in the century after Pratap.",
    alt: "Mewar painting of a Maharana's procession with horses, elephants and attendants",
    credit: {
      author: "Mewar artist",
      ...MET,
      source: "The Metropolitan Museum of Art, Gift of Charles A. Hamilton, 1984",
      sourceUrl: "https://www.metmuseum.org/art/collection/search/37916",
    },
    size: [1825, 2400],
  },
  {
    slug: "mewar-painting",
    ring: "middle",
    title: "Escapade at Night",
    place: "Painted by Chokha, about 1800–10",
    story: "A night scene by Chokha of Mewar. The court's painters set their stories among palaces, gardens and lakes like those of Udaipur.",
    alt: "Mewar painting of a night scene with a palace, gardens and figures beside water",
    credit: {
      author: "Chokha",
      ...MET,
      source: "The Metropolitan Museum of Art, Purchase, Friends of Asian Art Gifts, 2006",
      sourceUrl: "https://www.metmuseum.org/art/collection/search/73261",
    },
    size: [2400, 1845],
  },
  {
    slug: "rajput-katar",
    ring: "middle",
    title: "The Katar",
    place: "Rajasthan, 18th–19th century",
    story: "The katar, a push dagger held by an H-shaped grip, was carried across Rajasthan. This blade, with its silver-mounted sheath, dates from the eighteenth or nineteenth century.",
    alt: "A steel katar dagger beside its ornate silver-mounted sheath",
    credit: {
      author: "Unknown maker",
      ...MET,
      source: "The Metropolitan Museum of Art, Bequest of George C. Stone, 1935",
      sourceUrl: "https://www.metmuseum.org/art/collection/search/26812",
    },
    size: [1350, 2400],
  },

  // ---- Inner ring — The Etihasam Experience ------------------------------
  {
    slug: "etihasam-vr",
    ring: "inner",
    title: "A Third Eye to See History",
    place: "Mixed reality",
    story:
      "Etihasam's mixed-reality headset places historic forts and personalities around you, so you can walk among them, look closer and rewind the scene as you move through the place.",
    alt: "A person wearing a mixed-reality headset reaches out with one hand",
    credit: { author: "Etihasam", license: "© Etihasam", source: "etihasam.com", sourceUrl: "https://etihasam.com/" },
    size: [598, 417],
  },
  {
    slug: "imc-fitted",
    ring: "inner",
    title: "Fitting the Headset",
    place: "India Mobile Congress 2023",
    story: "Behind the scenes at India Mobile Congress 2023: the Etihasam team fits a visitor with the headset before her journey begins.",
    alt: "A team member adjusts the mixed-reality headset on a smiling visitor in front of the Etihasam screen",
    credit: { ...ETIHASAM, source: "Etihasam at India Mobile Congress 2023 (original video)" },
    size: [1920, 1080],
  },
  {
    slug: "palace-raise",
    ring: "inner",
    title: "Reaching into the Story",
    place: "Udaipur City Palace",
    story: "At Udaipur City Palace, a visitor raises a hand as the story unfolds around her in the palace corridor.",
    alt: "A visitor wearing the headset raises a hand under the arches of the palace corridor",
    credit: { ...ETIHASAM, source: "Etihasam at Udaipur City Palace (original video)" },
    size: [1080, 1920],
  },
  {
    slug: "palace-explore",
    ring: "inner",
    title: "Mixed Reality, Live",
    place: "Udaipur City Palace",
    story: "A guest turns to follow the narrative at Etihasam's showcase in Udaipur City Palace.",
    alt: "A guest in the headset turns in front of the Etihasam banner",
    credit: { ...ETIHASAM, source: "Etihasam at Udaipur City Palace (original video)" },
    size: [1080, 1920],
  },
  {
    slug: "palace-young",
    ring: "inner",
    title: "Touching History",
    place: "Udaipur City Palace",
    story: "A young visitor reaches out towards a scene only the headset can show, at Udaipur City Palace.",
    alt: "A young visitor in the headset reaches out a hand in front of the Etihasam banner",
    credit: { ...ETIHASAM, source: "Etihasam at Udaipur City Palace (original video)" },
    size: [1080, 1920],
  },
  {
    slug: "imc-stand",
    ring: "inner",
    title: "Etihasam at India Mobile Congress",
    place: "New Delhi, 2023",
    story: "The Etihasam stand at India Mobile Congress 2023, with the brand's screens and the tagline Syncing Generations with Wisdom.",
    alt: "A member of the Etihasam stand smiles beside screens showing the Etihasam logo",
    credit: { ...ETIHASAM, source: "Etihasam at India Mobile Congress 2023 (original video)" },
    size: [1920, 1080],
  },
];

export const wheelImage = {
  thumb: (slug: string) => `/images/wheel-of-history/thumb/${slug}`,
  full: (slug: string) => `/images/wheel-of-history/${slug}.webp`,
  md: (slug: string) => `/images/wheel-of-history/md/${slug}.webp`,
};
