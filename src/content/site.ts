/**
 * Approved editorial copy from “ETIHASAM WEBSITE FINAL.docx”.
 * Edit here to change site text. Keep “patent-filed” exact.
 * Items with `draft: true` are never rendered publicly.
 */

export const brand = {
  name: "Etihasam",
  company: "Artflix Private Limited",
  tagline: "Syncing Generations with Wisdom",
  philosophy: "Some stories deserve more than to be told. They deserve to be lived.",
  description:
    "Etihasam brings stories to life through cinematic, immersive experiences that connect people with the people, places, events and wisdom that have shaped our world.",
};

export const nav = [
  { href: "/", label: "Home" },
  { href: "/experiences/the-legacy-of-maharana", label: "The Legacy of Maharana" },
  { href: "/experiences", label: "Experiences" },
  { href: "/gallery", label: "Gallery & Videos" },
  { href: "/our-story", label: "Our Story" },
  { href: "/hospitality", label: "Hotels & Services" },
  { href: "/wildlife-packages", label: "Wildlife Packages" },
  { href: "/partnerships", label: "Partnerships" },
  { href: "/journal", label: "Journal" },
  { href: "/contact", label: "Contact" },
];

/** Compact desktop navigation. Hospitality and wildlife stay one click away. */
export const primaryNav = [
  { href: "/experiences", label: "Experiences" },
  { href: "/gallery", label: "Gallery" },
  { href: "/our-story", label: "Our Story" },
  { href: "/hospitality", label: "Hospitality" },
  { href: "/wildlife-packages", label: "Wildlife" },
];

/** The cinematic scroll story that opens the home page. */
export const story = {
  label: "Cinematic mixed reality",
  headline: ["Step Into", "History."],
  description:
    "Experience India's extraordinary heritage through cinematic mixed reality, where legendary stories unfold around you.",
  primary: { label: "Experience the Story", href: "#story-discovery" },
  secondary: { label: "Check Availability", href: "/book/the-legacy-of-maharana" },
  discovery: "What if you could walk inside history?",
  lens: "Through the lens, the room falls away.",
  past: ["Some stories deserve more than to be told.", "They deserve to be lived."],
  legendEyebrow: "Etihasam's flagship experience",
  legendTitle: "The Legacy of Maharana",
  legendLines: ["A legendary story.", "A new way to experience history."],
};

/** How a visit works: three chapters, told with real client footage. */
export const howItWorks = {
  eyebrow: "The experience",
  headline: "How History Comes Alive",
  chapters: [
    {
      n: "01",
      title: "Wear the Headset",
      body: "A member of the Etihasam team fits a lightweight mixed-reality headset. You can still see the room around you — nothing is cut off, and nothing is rushed.",
      video: "/media/video/ch1-wear-headset.mp4",
      poster: "/media/stills/imc-wearing.jpg",
      caption: "A visitor is fitted with the headset at India Mobile Congress 2023.",
    },
    {
      n: "02",
      title: "Step Into the Story",
      body: "Historical surroundings appear within your physical space. The corridor you are standing in becomes part of the story, and you walk into it at your own pace.",
      video: "/media/video/ch2-step-in.mp4",
      poster: "/media/stills/palace-walk.jpg",
      caption: "Walking into the story at Udaipur City Palace.",
    },
    {
      n: "03",
      title: "Experience the Legend",
      body: "The narrative unfolds around you through sight, sound and movement. You turn, approach and look closer — an audio-visual-kinesthetic way of discovering a story.",
      video: "/media/video/ch3-experience.mp4",
      poster: "/media/stills/palace-guide.jpg",
      caption: "A guest explores the experience with an Etihasam guide, Udaipur City Palace.",
    },
  ],
};

export const hero = {
  title: "Step Into Stories.",
  line: "Make History a part of your lived experience.",
  support: "What if you could walk beyond the pages of history and into the story itself?",
  body: "Etihasam creates cinematic mixed-reality experiences that transform the way we encounter history, heritage and culture — bringing extraordinary stories to life into the spaces around us.",
  descriptor: "A new dimension of cultural storytelling.",
  captionLeft: "Eight windows into Etihasam — from the headset to the fort walls. Select one, or enter the gallery.",
  captionRight: "Every panel opens a story: the experience, its making, its venues and its original footage.",
};

export const centralIdea = {
  headline: "History was never meant to remain on a page.",
  paragraphs: [
    "For centuries, stories have travelled across generations through monuments, manuscripts, oral traditions and living cultural practices.",
    "Yet the way we encounter many of these stories has remained largely unchanged.",
    "At Etihasam, we believe that heritage should not simply be observed. It should be experienced, explored and remembered.",
    "We bring stories to life through a distinctive cinematic experience that transforms audiences from passive observers into active participants.",
  ],
  closer: "Because the most powerful way to understand a story is sometimes to live inside it.",
};

export const difference = {
  eyebrow: "The Etihasam difference",
  headline: "The next leap in storytelling.",
  sub: "From watching a film to stepping inside it.",
  intro: [
    "Just as cinema transformed the way we experienced pictures, Etihasam is reimagining how we experience films.",
    "Introducing India's first film you can walk into — a pioneering cinematic mixed-reality experience that brings stories beyond the screen and into the physical world.",
    "Built on a patent-filed proprietary platform, Etihasam combines cinematic storytelling with a holistic audio-visual-kinesthetic learning approach, transforming audiences from passive spectators into active participants.",
    "More than just a technological innovation, it is a rare, engaging experience designed to captivate audiences across generations — bringing families, children and adults together through the universal power of storytelling.",
  ],
  pillars: [
    { title: "A New Dimension of Cinema", body: "From watching a story unfold on a screen to physically stepping into its world." },
    {
      title: "Holistic Experiential Learning",
      body: "Move through a carefully designed narrative, discovering the story through your own physical presence and exploration. An integrated audio-visual-kinesthetic approach that engages audiences through sight, sound and movement.",
    },
    {
      title: "Heritage Meets Innovation",
      body: "An experience across generations: history, cultural knowledge and cinematic technology together, creating memorable intergenerational experiences through shared discovery and engagement.",
    },
  ],
};

export const flagship = {
  slug: "the-legacy-of-maharana",
  eyebrow: "Etihasam's flagship experience · Screening now",
  title: "The Legacy of Maharana",
  strap: "A legendary story. A new way to experience history.",
  question:
    "What if you could do more than watch the story of Maharana Pratap? What if you could step into his world and meet him face to face?",
  body: [
    "A pioneering cinematic mixed-reality experience that brings the extraordinary story of one of India's most revered historical figures to life.",
    "Experience the courage, conviction and enduring legacy of Maharana Pratap through a cinematic narrative that unfolds around you.",
  ],
  origin: "Conceptualised at NYU. Brought to life through Indian heritage, craftsmanship and innovation.",
  details: [
    ["Format", "Cinematic mixed reality"],
    ["Duration", "Approximately 8–10 minutes"],
    ["Participation", "One Explorer at a time"],
    ["Experience", "Walk-through cinematic narrative"],
    ["Concept", "Conceptualised at NYU"],
    ["Platform", "Proprietary, patent-filed"],
  ] as [string, string][],
  kumbhalgarh: {
    eyebrow: "A historic homecoming · Kumbhalgarh Fort",
    tag: "A UNESCO World Heritage Site",
    headline: "Where his story began, the legend came alive.",
    paragraphs: [
      "There could be no more meaningful setting to present the story of Maharana Pratap than Kumbhalgarh Fort — traditionally recognised as his birthplace.",
      "At this UNESCO World Heritage Site, under the custodianship of the Archaeological Survey of India, Ministry of Culture, Etihasam was invited to showcase this novel cinematic experience on the occasion of Maharana Pratap Jayanti.",
      "The occasion held particular significance: the room associated with Maharana Pratap's birth was opened to the public for the first time for tourists to offer prayers.",
      "Representatives of the Mewar royal family, together with the Etihasam team, were invited. And Etihasam presented its new form of storytelling and introduced visitors to the extraordinary legend born within the fort centuries ago.",
      "As Maharana Pratap appeared in motion before visitors, within the very fort whose soil carries his legacy, history took on an entirely different dimension.",
      "For visitors, it was more than watching a historical figure on a screen. It was an evocative encounter with a legendary personality in the very place associated with his beginnings.",
    ],
    closer: "A story returning to its roots. A legacy experienced in its own soil.",
    note: "Kumbhalgarh Fort was the historic showcase location. It is not a bookable venue.",
  },
  craft: {
    eyebrow: "Crafted with heritage. Created with purpose.",
    headline: "Every detail has a story of its own.",
    intro: [
      "An experience rooted in India's heritage deserves to be created with the same spirit of authenticity and craftsmanship.",
      "From its music and costumes to its weapons and performances, The Legacy of Maharana Pratap brings together creative talent and traditional craftsmanship from across India.",
    ],
    items: [
      {
        key: "music",
        title: "Music with cinematic depth",
        body: "The music was co-produced with the Assistant Musical Director associated with the films Pushpa and Toxic, bringing a distinctive cinematic dimension to the narrative.",
        image: "/images/placeholders/music-recording.jpg",
      },
      {
        key: "costume",
        title: "Craftsmanship across generations",
        body: "The costume was designed by an 80-year-old master tailor from Jodhpur, bringing decades of traditional tailoring knowledge and craftsmanship into the production.",
        image: "/images/placeholders/craft-tailor.jpg",
      },
      {
        key: "weapons",
        title: "Weapons shaped by local artisans",
        body: "The weapons were designed by artisans from Udaipur, bringing regional craftsmanship into the visual world of the experience.",
        image: "/images/placeholders/weapons.jpg",
      },
      {
        key: "acting",
        title: "Local talent, global possibilities",
        body: "The actor was selected from Udaipur, reflecting our commitment to discovering, encouraging and empowering local talent through opportunities in cinematic storytelling.",
        image: "/images/placeholders/stage-figure.jpg",
      },
      {
        key: "voice",
        title: "A voice that carries the epic",
        body: "The narration features an actor who portrayed Rishi Ved Vyas in the new Mahabharat series, lending a distinctive voice to this historical narrative.",
        image: "/images/placeholders/making-of.jpg",
      },
    ],
    belief:
      "World-class storytelling need not look beyond India for extraordinary talent. It can be created by bringing together the country's own artists, artisans and storytellers.",
  },
  hospitality: {
    eyebrow: "Exclusively at Club Mahindra Udaipur",
    headline: "A legendary experience finds a new home.",
    paragraphs: [
      "Following its showcase at Kumbhalgarh Fort, The Legacy of Maharana Pratap was launched at Club Mahindra Udaipur, exclusively for its members.",
      "Bringing together India's historical legacy and a contemporary cinematic experience, the launch introduced resort guests to a distinctive new way of engaging with cultural storytelling.",
      "Designed to be experienced rather than simply watched, the production offers guests an opportunity to encounter the story of Maharana Pratap through Etihasam's walk-through cinematic mixed-reality format.",
      "An experience that brings together heritage, innovation and the joy of discovery — within a premium hospitality setting.",
    ],
  },
  audiences: {
    eyebrow: "Loved by audiences. Experienced across generations.",
    headline: "More than an experience. A shared memory.",
    paragraphs: [
      "The response from Club Mahindra members has been encouraging, reinforcing the appeal of a storytelling format that brings generations together.",
      "From children discovering a legendary figure to adults reconnecting with a defining chapter of India's history, the experience has resonated with audiences across generations.",
      "The response reflects the potential of a new storytelling medium — one that makes cultural narratives engaging, accessible and memorable.",
    ],
    closer: "Because some stories are best experienced together.",
    /** Draft until the measurement period and survey method are supplied. */
    stats: {
      draft: true,
      items: [
        ["500+", "Members experienced"],
        ["4.75/5", "Average rating"],
        ["99%", "Positive recommendations"],
        ["All ages", "Intergenerational appeal"],
      ],
    },
  },
  closing:
    "From the birthplace of a legend to a new generation of storytellers — The Legacy of Maharana Pratap represents Etihasam's belief that history deserves to be experienced, not merely remembered.",
};

export const partnerships = {
  headline: "Partner with Etihasam.",
  intro:
    "We work with institutions and hospitality partners to bring cinematic heritage experiences to the places where stories matter most.",
  sectors: [
    { name: "Hospitality", status: "active", body: "The Legacy of Maharana launched at Club Mahindra Udaipur, exclusively for its members." },
    { name: "Cultural tourism", status: "active", body: "Experiences that give visitors a deeper encounter with the places they travel to." },
    { name: "Heritage institutions", status: "coming-soon", body: "Partnerships with heritage sites and their custodians." },
    { name: "Museums", status: "coming-soon", body: "Walk-through narratives for museum audiences." },
    { name: "Education", status: "coming-soon", body: "Audio-visual-kinesthetic learning for schools and learners." },
  ] as { name: string; status: "active" | "coming-soon"; body: string }[],
};

export const ourStory = {
  headline: "The art of bringing heritage to life.",
  intro:
    "Etihasam is a premium Indian cultural-experiences and immersive storytelling company, combining India's extraordinary heritage with cinematic storytelling, innovation and experiential learning.",
  identities: [
    ["The brand", "Etihasam"],
    ["The company", "Artflix Private Limited"],
    ["The medium", "A proprietary, patent-filed cinematic mixed-reality storytelling platform"],
    ["The experiences", "Stories that people can physically walk into"],
  ] as [string, string][],
  values: [
    ["Regal", "Inspired by India's royal heritage"],
    ["Timeless", "Beyond trends and technological fashions"],
    ["Sophisticated", "Minimal, cinematic and considered"],
    ["Innovative", "A new way of experiencing stories"],
    ["Intellectual", "Rooted in history, research and storytelling"],
    ["Premium", "Curated, exclusive and thoughtfully produced"],
    ["Global", "Indian in origin, international in ambition"],
  ] as [string, string][],
  /** Founders, vision and mission now come from etihasam.com (see `original`). */
  founders: { draft: false },
};

/** Journal entries. None are approved for publication yet. */
export const journal: { slug: string; title: string; date: string; excerpt: string; body: string[]; image: string; draft: boolean }[] = [
  {
    slug: "a-story-returning-to-its-roots",
    title: "A story returning to its roots",
    date: "",
    excerpt: "Draft: notes on presenting The Legacy of Maharana at Kumbhalgarh Fort.",
    body: ["Draft — awaiting approved copy, date and photographs."],
    image: "/images/placeholders/fort-ramparts.jpg",
    draft: true,
  },
];

export const legalDraftNotice =
  "This page is a working draft and has not been reviewed by Artflix Private Limited's legal advisers. Final text to be supplied before launch.";

/* ------------------------------------------------------------------------- */
/* Original content from etihasam.com (home, about-us, gallery, contact-us). */
/* ------------------------------------------------------------------------- */

export const original = {
  pillars: [
    {
      key: "mr",
      title: "Mixed Reality",
      body: "Through this device we can see images created by a computer that appear to surround the person looking at them and seem almost real.",
      icon: "/brand/pillar-mr.png",
    },
    {
      key: "history",
      title: "History",
      body: "It tells us how, when, and where our ancient heroes lived and how they sacrificed their lives for us to get better today.",
      icon: "/brand/pillar-history.png",
    },
    {
      key: "technology",
      title: "Technology",
      body: "In the era of AI it is very important to take maximum benefit of technology in a right way to give people what they only think of whenever they visit any historic place.",
      icon: "/brand/pillar-technology.png",
    },
  ],
  oneOfAKind: {
    headline: "A one-of-a-kind mixed-reality experience",
    sub: "Travel back in time and live the moments of history as they unfold in front of you.",
  },
  thirdEye: {
    headline: "A third eye to see history",
    body: "It is possible for people to become part of historic events through a device that shows every move as if it is happening in front of them. The mixed-reality app allows visitors to see historic forts and other places in a realistic way, and to rewind, zoom in and examine the scenes as they move through the place.",
  },
  vision:
    "We aim to foster informed individuals that are aware of our past, conscious of our present and sensible towards our future, by amalgamating ancient history with mixed-reality technology.",
  mission: {
    lead: "To preserve our ancient wisdom and rich cultural history by:",
    points: [
      "Implementing and providing a mixed-reality experiential tourism service at various venues, as a highly enticing, immersive and innovative way of storytelling and educating visitors about our rich cultural heritage.",
      "Promoting Make in India and generating local employment throughout the service.",
    ],
  },
  journey: [
    {
      title: "The annoying capstone project at NYU",
      body: "In a not-so-distant past, it all began with a seemingly unbearable capstone project at NYU. The only goal at that point was to get those hard-earned credits necessary for passing the course.",
    },
    {
      title: "The spark of brainstorming",
      body: "Despite the lack of initial motivation, the project required intense brainstorming sessions. We began to delve deep into ideas, trying to find a unique angle for the capstone project.",
    },
    {
      title: "The spark of innovation",
      body: "Somewhere along the way, amidst the sleepless nights and heated debates, a spark of inspiration ignited. What started as a sleepless nights' chore transformed into an idea whose potential would not let us sleep.",
    },
    {
      title: "The birth of a business model",
      body: "The idea grew and evolved, becoming a highly innovative business model. We integrated technology in ways we hadn't thought possible and designed something that could genuinely disrupt the market.",
    },
    {
      title: "A deeper vision",
      body: "As the project progressed, the team's vision expanded. They saw an opportunity not only to innovate but also to make a meaningful impact on their community and country.",
    },
    {
      title: "Passion and ambition unleashed",
      body: "The ambition grew, and the project was infused with an incredible passion for creating a one-of-a-kind solution. It was no longer a mere assignment; it was a mission.",
    },
    {
      title: "The birth of E-tihasam",
      body: "What emerged is E-tihasam: an amalgamation of technology and tradition, and a dedication to elevating our heritage through technology.",
    },
  ],
  founders: [
    {
      name: "Dhruvraj Singh Rathore",
      role: "Co-founder",
      credential: "MS in Management, Design Innovation concentration — Tandon School of Engineering, New York University (NYU), New York",
      initials: "DR",
      /** No founder photograph is published on etihasam.com; supply one to show it. */
      photo: "",
    },
    {
      name: "Priya Rathore",
      role: "Co-founder",
      credential: "PhD in Neuropsychology — All India Institute of Medical Sciences (AIIMS), New Delhi, India",
      initials: "PR",
      photo: "",
    },
  ],
  /** Showcases as captioned in the gallery on etihasam.com. */
  showcases: [
    { title: "Udaipur City Palace × Etihasam Survey", image: "/media/showcase/udaipur-city-palace-survey.jpg" },
    { title: "IMC 2023", image: "/media/showcase/imc-2023.jpg" },
    { title: "Rising Rajasthan 2024", image: "/media/showcase/rising-rajasthan-2024.jpg" },
    { title: "Ministry of Tourism & Culture", image: "/media/showcase/ministry-tourism-culture.jpg" },
    { title: "GAFX 2025", image: "/media/showcase/gafx-2025.jpg" },
    { title: "Rajasthan IT Day 2025", image: "/media/showcase/rajasthan-it-day-2025.jpg" },
  ],
  videos: [
    {
      slug: "udaipur-city-palace",
      title: "Visitors step into the story at Udaipur City Palace",
      caption: "Guests try the Etihasam experience in the palace corridors, and share their reactions.",
      src: "/media/video/udaipur-city-palace.mp4",
      poster: "/media/stills/palace-hand.jpg",
      orientation: "portrait" as const,
      duration: "0:48",
    },
    {
      slug: "imc-2023",
      title: "Etihasam at India Mobile Congress 2023",
      caption: "Visitors try the Etihasam experience at India Mobile Congress 2023.",
      src: "/media/video/etihasam-imc-2023.mp4",
      poster: "/media/stills/imc-young-visitor.jpg",
      orientation: "landscape" as const,
      duration: "1:48",
    },
  ],
};
