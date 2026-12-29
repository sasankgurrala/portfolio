const IMG = {"cu2":[["cu2-01",0.75],["cu2-02",0.75],["cu2-03",0.751],["cu2-04",0.75],["cu2-05",0.751],["cu2-06",0.75],["cu2-07",1.3333],["cu2-08",0.75],["cu2-09",0.75],["cu2-10",0.75],["cu2-11",0.75],["cu2-12",0.751],["cu2-13",0.75],["cu2-14",0.75],["cu2-15",0.75]],"onegolf":[["onegolf-01",0.7966],["onegolf-02",0.6657],["onegolf-03",0.9326],["onegolf-04",0.75],["onegolf-05",0.751],["onegolf-06",0.75],["onegolf-07",0.9845],["onegolf-08",2.6807],["onegolf-09",0.7146],["onegolf-10",0.9495],["onegolf-11",0.7997],["onegolf-12",1.3213],["onegolf-13",0.8043],["onegolf-14",0.6675],["onegolf-15",0.5669]],"off-duty":[["off-duty-01",0.75],["off-duty-02",0.75],["off-duty-03",0.75],["off-duty-04",0.75]],"swetha":[["swetha-01",0.75],["swetha-02",0.75],["swetha-03",1.3333],["swetha-04",0.75],["swetha-05",0.75],["swetha-06",0.75],["swetha-07",0.75],["swetha-08",0.75],["swetha-09",0.75],["swetha-10",0.7401],["swetha-11",0.6667]],"heirloom":[["heirloom-01",0.7769],["heirloom-02",0.7246],["heirloom-03",0.7771],["heirloom-04",0.7967],["heirloom-05",0.7614],["heirloom-06",0.7934],["heirloom-07",0.7201],["heirloom-08",0.7566],["heirloom-09",0.7672],["heirloom-10",0.7171],["heirloom-11",0.7267],["heirloom-12",0.7701],["heirloom-13",0.8706],["heirloom-14",1.7595],["heirloom-15",0.6294],["heirloom-16",0.7681],["heirloom-17",0.7655],["heirloom-18",0.7596],["heirloom-19",0.7618],["heirloom-20",1.8989],["heirloom-21",0.7701],["heirloom-22",0.779],["heirloom-23",0.8258],["heirloom-24",0.6591],["heirloom-25",0.7361],["heirloom-26",0.7342],["heirloom-27",0.6249],["heirloom-28",0.7328],["heirloom-29",0.6295],["heirloom-30",0.6851],["heirloom-31",0.5789],["heirloom-32",0.5945],["heirloom-33",0.7346],["heirloom-34",0.75],["heirloom-35",0.592],["heirloom-36",0.592],["heirloom-37",0.7615],["heirloom-38",0.7555],["heirloom-39",0.7643],["heirloom-40",0.6846],["heirloom-41",0.7553],["heirloom-42",0.7563]],"silk-stage":[["silk-stage-01",0.8101],["silk-stage-02",0.6354],["silk-stage-03",1.3333],["silk-stage-04",0.75],["silk-stage-05",1.3333],["silk-stage-06",0.75]],"vows":[["vows-01",0.75],["vows-02",0.75],["vows-03",0.75],["vows-04",0.75],["vows-05",0.75],["vows-06",0.75],["vows-07",0.75],["vows-08",0.75],["vows-09",0.9987],["vows-10",0.7533],["vows-11",0.75],["vows-12",0.75],["vows-13",0.7046],["vows-14",0.75],["vows-15",0.75],["vows-16",0.75],["vows-17",0.8456],["vows-18",0.9564],["vows-19",1.0263],["vows-20",0.75],["vows-21",0.75],["vows-22",0.75],["vows-23",0.75],["vows-24",0.75],["vows-25",1.1111],["vows-26",0.75],["vows-27",0.75],["vows-28",0.8708],["vows-29",0.75],["vows-30",0.7163],["vows-31",0.75],["vows-32",0.8837],["vows-33",0.75],["vows-34",0.7077],["vows-35",0.9211],["vows-36",0.9492],["vows-37",0.75],["vows-38",0.7094],["vows-39",0.75]],"silver":[["silver-01",0.8139],["silver-02",2.2576],["silver-03",0.75],["silver-04",0.8174],["silver-05",0.75],["silver-06",0.7658],["silver-07",1.3333],["silver-08",0.8367],["silver-09",0.7882],["silver-10",0.5426],["silver-11",0.75],["silver-12",0.7143]],"after-dark":[["after-dark-01",0.6449],["after-dark-02",1.1991],["after-dark-03",0.75],["after-dark-04",0.75],["after-dark-05",0.75],["after-dark-06",0.75],["after-dark-07",0.75],["after-dark-08",0.75],["after-dark-09",0.75],["after-dark-10",0.75],["after-dark-11",0.75],["after-dark-12",0.75],["after-dark-13",0.75],["after-dark-14",0.75],["after-dark-15",0.75]]};

/* ==========================================================
   SITE CONFIG — replace these with your brand details
   ========================================================== */
window.CONFIG = {
  brand: "letthemcook.studio",     // wordmark
  tagline: "Wedding, portrait & editorial photography",
  email: "letthemcook.studio@gmail.com",   // enquiries are sent here
  phone: "",                       // optional, e.g. "+91 00000 00000"
  instagram: "https://instagram.com/letthemcook.studio",
  website: "https://letthemcook.studio",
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
    slug: "vows", tone: "#7D604B", num: "I",
    title: "Pooja & Aditya",
    subtitle: "The Vows",
    category: "Wedding",
    sub: "Ceremony · Colour",
    date: "24 Feb 2026",
    quote: ["Turmeric, marigold,", "and a <b>thousand small glances</b>."],
    images: IMG.vows
  },
  {
    slug: "silver", tone: "#66625D", num: "II",
    title: "In Silver",
    subtitle: "Pooja & Aditya",
    category: "Candid",
    sub: "Pooja & Aditya · Monochrome",
    date: "24 Feb 2026",
    quote: ["Take the colour away", "and <b>only the feeling</b> remains."],
    images: IMG.silver
  },
  {
    slug: "after-dark", tone: "#756251", num: "III",
    title: "After Dark",
    subtitle: "The Reception",
    category: "Events",
    sub: "Pooja & Aditya · Reception",
    date: "24—25 Feb 2026",
    quote: ["Chandeliers, velvet,", "and <b>the night that followed</b>."],
    images: IMG["after-dark"]
  },
  {
    slug: "swetha", tone: "#7F604B", num: "IV",
    title: "Swetha",
    subtitle: "An Editorial",
    category: "Portrait",
    sub: "Editorial · Fashion",
    date: "2026",
    quote: ["Silk, sunlight,", "and <b>a stillness worth keeping</b>."],
    images: IMG.swetha
    },
  {
    slug: "heirloom", tone: "#8A5A4A", num: "V",
    title: "Heirloom",
    subtitle: "A Couture Study",
    category: "Fashion",
    sub: "Studio · Monochrome & Colour",
    date: "07 Dec 2026",
    quote: ["Woven by hand,", "and <b>worn like memory</b>."],
    images: IMG.heirloom
  },
  {
    slug: "silk-stage", tone: "#756449", num: "VI",
    title: "Silk & Stage",
    subtitle: "Portraits",
    category: "Fashion",
    sub: "Studio · Portrait",
    date: "Dec 2026",
    quote: ["One step into the light,", "and <b>the room holds its breath</b>."],
    images: IMG["silk-stage"]
  },
  {
    slug: "onegolf", tone: "#70633F", num: "VII",
    title: "OneGolf",
    subtitle: "#OGTurns5",
    category: "Pubs & Breweries",
    sub: "Brand · Nightlife",
    date: "12—13 Dec 2026",
    quote: ["Floodlights, fairways,", "and <b>a crowd that stayed late</b>."],
    images: IMG.onegolf
  },
  {
    slug: "off-duty", tone: "#6B6746", num: "VIII",
    title: "Off Duty",
    subtitle: "A Portrait",
    category: "Portrait",
    sub: "Outdoor · Daylight",
    date: "29 Oct 2026",
    quote: ["Sunglasses on,", "and <b>nowhere to be</b>."],
    images: IMG["off-duty"]
  },
  {
    slug: "cu2", tone: "#70644F", num: "IX",
    title: "CU2",
    subtitle: "Behind the Bar",
    category: "Pubs & Breweries",
    sub: "Brewery · Nightlife",
    date: "Dec 2026",
    quote: ["Neon, copper taps,", "and <b>a pour worth waiting for</b>."],
    images: IMG.cu2
  }
];

/* ==========================================================
   REELS — motion on the Studio page, played in order
   ========================================================== */
window.REELS = [
  { src: "assets/video/reel-01.mp4", poster: "assets/video/reel-01.webp" },
  { src: "assets/video/reel-02.mp4", poster: "assets/video/reel-02.webp" }
];
