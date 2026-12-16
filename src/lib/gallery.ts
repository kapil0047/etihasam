import type { DB } from "@/db";
import { centralIdea, difference, flagship, original } from "@/content/site";
import { listOfferings } from "./catalog";

export type GalleryAction = { label: string; href: string; kind: "book" | "enquire" | "read" };
export type GalleryItem = {
  slug: string;
  kicker: string;
  title: string;
  image: string;
  alt: string;
  summary: string;
  facts: [string, string][];
  action: GalleryAction;
  secondary?: GalleryAction;
  isDemo?: boolean;
  placeholder: boolean;
};

const BOOK = "/book/the-legacy-of-maharana";
const FLAGSHIP_PAGE = "/experiences/the-legacy-of-maharana";

const G = "/media/g";

/** The eight panels of the immersive gallery (and its HTML equivalents). Real
    client photographs and footage are used wherever they exist; the rest are
    labelled (placeholder: true). */
export async function getGalleryItems(db: DB): Promise<GalleryItem[]> {
  const offers = await listOfferings(db);
  const fl = offers.find((o) => o.slug === flagship.slug);
  const eligibility = fl?.eligibility ?? "Exclusively for Club Mahindra members at Club Mahindra Udaipur.";
  return [
    {
      slug: "mixed-reality",
      kicker: "The medium",
      title: "Mixed Reality",
      image: `${G}/imc-wearing.jpg`,
      alt: "A visitor is fitted with the Etihasam mixed-reality headset at India Mobile Congress 2023",
      summary: `${original.pillars[0].body} ${original.thirdEye.body}`,
      facts: [
        ["Format", "Walk-through cinematic mixed reality"],
        ["Platform", "Proprietary, patent-filed"],
      ],
      action: { label: "See how it works", href: "/#how-it-works", kind: "read" },
      secondary: { label: "About the platform", href: "/our-story#platform", kind: "read" },
      placeholder: false,
    },
    {
      slug: "the-legacy-of-maharana",
      kicker: "Flagship · Screening now",
      title: "The Legacy of Maharana",
      image: `${G}/maharana.jpg`,
      alt: "Maharana Pratap in armour and saffron turban beside his horse, from The Legacy of Maharana film",
      summary: `${flagship.question} ${flagship.body[1]}`,
      facts: [
        ["Venue", fl?.venue?.name ?? "Club Mahindra Udaipur"],
        ["Eligibility", eligibility],
        ["Duration", fl?.duration ?? "Approximately 8–10 minutes"],
        ["Payment", "Reserve online, pay later"],
      ],
      action: { label: "Check available slots", href: BOOK, kind: "book" },
      secondary: { label: "Explore the experience", href: FLAGSHIP_PAGE, kind: "read" },
      placeholder: false,
    },
    {
      slug: "kumbhalgarh-fort",
      kicker: "A historic homecoming",
      title: "Kumbhalgarh Fort",
      image: `${G}/kumbhalgarh.jpg`,
      alt: "Illustration: the walls of Kumbhalgarh Fort climbing to its summit palace at dusk",
      summary: `${flagship.kumbhalgarh.paragraphs[0]} ${flagship.kumbhalgarh.paragraphs[1]} ${flagship.kumbhalgarh.closer}`,
      facts: [
        ["Site", "UNESCO World Heritage Site, under the custodianship of the Archaeological Survey of India"],
        ["Role", "Historic showcase location — not a bookable venue"],
      ],
      action: { label: "Read the story", href: `${FLAGSHIP_PAGE}#kumbhalgarh`, kind: "read" },
      placeholder: false,
    },
    {
      slug: "indian-heritage",
      kicker: "Why we exist",
      title: "Indian Heritage",
      image: `${G}/palace-walk.jpg`,
      alt: "A visitor wearing the headset walks the carpeted corridor of Udaipur City Palace",
      summary: `${centralIdea.headline} ${centralIdea.paragraphs[2]} ${original.vision}`,
      facts: [["Seen here", "Udaipur City Palace × Etihasam survey"]],
      action: { label: "Our vision and mission", href: "/#vision", kind: "read" },
      placeholder: false,
    },
    {
      slug: "behind-the-scenes",
      kicker: "The making of",
      title: "Behind the Scenes",
      image: `${G}/imc-fitting.jpg`,
      alt: "An Etihasam team member fits the headset on a visitor at India Mobile Congress 2023",
      summary: `${flagship.craft.intro.join(" ")} ${flagship.craft.belief}`,
      facts: [
        ["Music", "Co-produced with the Assistant Musical Director associated with Pushpa and Toxic"],
        ["Costume", "Designed by an 80-year-old master tailor from Jodhpur"],
      ],
      action: { label: "Artistry and craftsmanship", href: `${FLAGSHIP_PAGE}#craft`, kind: "read" },
      placeholder: false,
    },
    {
      slug: "original-experiences",
      kicker: "Experiences",
      title: "Original Experiences",
      image: `${G}/palace-boy.jpg`,
      alt: "A young visitor in the headset reaches out towards the story, Udaipur City Palace",
      summary: `${difference.intro[1]} ${difference.intro[3]}`,
      facts: [["Now screening", "The Legacy of Maharana"]],
      action: { label: "View experiences", href: "/experiences", kind: "read" },
      placeholder: false,
    },
    {
      slug: "club-mahindra-udaipur",
      kicker: "Exclusively at Club Mahindra Udaipur",
      title: "Club Mahindra Udaipur",
      image: `${G}/resort-courtyard.jpg`,
      alt: "Placeholder: a resort courtyard with arches at dusk",
      summary: `${flagship.clubMahindra.paragraphs[0]} ${flagship.clubMahindra.paragraphs[3]}`,
      facts: [["Eligibility", eligibility]],
      action: { label: "Check available slots", href: BOOK, kind: "book" },
      secondary: { label: "About the launch", href: `${FLAGSHIP_PAGE}#club-mahindra`, kind: "read" },
      placeholder: true,
    },
    {
      slug: "original-video-gallery",
      kicker: "Watch",
      title: "Original Video Gallery",
      image: `${G}/imc-young-visitor.jpg`,
      alt: "A young visitor wears the Etihasam headset at India Mobile Congress 2023",
      summary: `${original.videos.map((v) => v.title).join(". ")}. Photographs from ${original.showcases.map((x) => x.title).join(", ")}.`,
      facts: [],
      action: { label: "Watch the videos", href: "/gallery", kind: "read" },
      placeholder: false,
    },
  ];
}
