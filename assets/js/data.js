const IMG_NEW = {"heirloom":[["heirloom-01",0.75],["heirloom-02",0.7972],["heirloom-03",0.75],["heirloom-04",0.75],["heirloom-05",0.75],["heirloom-06",0.6963],["heirloom-07",0.75],["heirloom-08",0.8153],["heirloom-09",0.6706],["heirloom-10",0.75],["heirloom-11",0.75],["heirloom-12",0.75],["heirloom-13",0.75],["heirloom-14",0.75],["heirloom-15",0.75],["heirloom-16",0.75],["heirloom-17",0.75],["heirloom-18",0.75],["heirloom-19",0.592],["heirloom-20",0.75],["heirloom-21",0.75]],"silk-stage":[["silk-stage-01",0.6668],["silk-stage-02",1.0],["silk-stage-03",0.6668],["silk-stage-04",0.6667],["silk-stage-05",0.8101],["silk-stage-06",0.8],["silk-stage-07",0.6765]],"onegolf":[["onegolf-01",0.7966],["onegolf-02",0.6657],["onegolf-03",0.9324],["onegolf-04",0.9326],["onegolf-05",0.75],["onegolf-06",0.751],["onegolf-07",0.75],["onegolf-08",0.9845],["onegolf-09",2.6807],["onegolf-10",0.7146],["onegolf-11",0.9495],["onegolf-12",0.7997],["onegolf-13",1.3213],["onegolf-14",0.8043],["onegolf-15",0.6675]],"off-duty":[["off-duty-01",0.75],["off-duty-02",0.75],["off-duty-03",0.75]]};
const IMG = {"vows":[["vows-01",0.75],["vows-02",0.75],["vows-03",0.75],["vows-04",0.75],["vows-05",0.75],["vows-06",0.75],["vows-07",0.75],["vows-08",0.75],["vows-09",0.75],["vows-10",0.75],["vows-11",0.75],["vows-12",0.75],["vows-13",0.75],["vows-14",0.75],["vows-15",0.75],["vows-16",0.75],["vows-17",0.75],["vows-18",0.75],["vows-19",0.75],["vows-20",0.75]],"silver":[["silver-01",0.75],["silver-02",0.75],["silver-03",0.75],["silver-04",0.75],["silver-05",0.75],["silver-06",0.75],["silver-07",1.3333],["silver-08",0.75],["silver-09",0.75],["silver-10",0.75],["silver-11",0.75]],"after-dark":[["after-dark-01",0.75],["after-dark-02",1.1991],["after-dark-03",0.75],["after-dark-04",0.75],["after-dark-05",0.75],["after-dark-06",0.75],["after-dark-07",0.75],["after-dark-08",0.75],["after-dark-09",0.75],["after-dark-10",0.75],["after-dark-11",0.75],["after-dark-12",0.75]],"swetha":[["swetha-01",0.75],["swetha-02",0.75],["swetha-03",0.75],["swetha-04",0.75],["swetha-05",1.3333],["swetha-06",0.75],["swetha-07",0.75],["swetha-08",0.75],["swetha-09",0.75],["swetha-10",0.75],["swetha-11",0.7401],["swetha-12",0.6667],["swetha-13",0.75]]};

/* ==========================================================
   SITE CONFIG — replace these with your brand details
   ========================================================== */
window.CONFIG = {
  brand: "letthemcook.studio",     // wordmark
  tagline: "Wedding, portrait & editorial photography",
  email: "hello@yourdomain.com",   // enquiries are sent here
  phone: "",                       // optional, e.g. "+91 00000 00000"
  instagram: "https://instagram.com/",
  city: "India",                   // shown next to the live clock
  timezone: "Asia/Kolkata",
  year: 2026
};

/* ==========================================================
   STORIES — each one is a chapter in the archive.
   images: [file-stem, aspect ratio (w/h)]
   ========================================================== */
window.STORIES = [
  {
    slug: "vows", num: "I",
    title: "Pooja & Aditya",
    subtitle: "The Vows",
    category: "Wedding",
    sub: "Ceremony · Colour",
    date: "24 Feb 2026",
    quote: ["Turmeric, marigold,", "and a <b>thousand small glances</b>."],
    images: IMG.vows
  },
  {
    slug: "silver", num: "II",
    title: "In Silver",
    subtitle: "Pooja & Aditya",
    category: "Candid",
    sub: "Pooja & Aditya · Monochrome",
    date: "24 Feb 2026",
    quote: ["Take the colour away", "and <b>only the feeling</b> remains."],
    images: IMG.silver
  },
  {
    slug: "after-dark", num: "III",
    title: "After Dark",
    subtitle: "The Reception",
    category: "Events",
    sub: "Pooja & Aditya · Reception",
    date: "24—25 Feb 2026",
    quote: ["Chandeliers, velvet,", "and <b>the night that followed</b>."],
    images: IMG["after-dark"]
  },
  {
    slug: "swetha", num: "IV",
    title: "Swetha",
    subtitle: "An Editorial",
    category: "Portrait",
    sub: "Editorial · Fashion",
    date: "2026",
    quote: ["Silk, sunlight,", "and <b>a stillness worth keeping</b>."],
    images: IMG.swetha
    },
  {
    slug: "heirloom", num: "V",
    title: "Heirloom",
    subtitle: "A Couture Study",
    category: "Fashion",
    sub: "Studio · Monochrome & Colour",
    date: "07 Dec 2026",
    quote: ["Woven by hand,", "and <b>worn like memory</b>."],
    images: IMG_NEW.heirloom
  },
  {
    slug: "silk-stage", num: "VI",
    title: "Silk & Stage",
    subtitle: "Portraits & Runway",
    category: "Fashion",
    sub: "Studio · Runway",
    date: "Dec 2026",
    quote: ["One step into the light,", "and <b>the room holds its breath</b>."],
    images: IMG_NEW["silk-stage"]
  },
  {
    slug: "onegolf", num: "VII",
    title: "OneGolf",
    subtitle: "#OGTurns5",
    category: "Events",
    sub: "Brand · Nightlife",
    date: "12—13 Dec 2026",
    quote: ["Floodlights, fairways,", "and <b>a crowd that stayed late</b>."],
    images: IMG_NEW.onegolf
  },
  {
    slug: "off-duty", num: "VIII",
    title: "Off Duty",
    subtitle: "A Portrait",
    category: "Portrait",
    sub: "Outdoor · Daylight",
    date: "29 Oct 2026",
    quote: ["Sunglasses on,", "and <b>nowhere to be</b>."],
    images: IMG_NEW["off-duty"]
  }
];

/* ==========================================================
   REELS — motion on the Studio page, played in order
   ========================================================== */
window.REELS = [
  { src: "assets/video/reel-01.mp4", poster: "assets/video/reel-01.webp" },
  { src: "assets/video/reel-02.mp4", poster: "assets/video/reel-02.webp" }
];
