export type ProjectFact = { value: string; label: string };

export type Project = {
  slug: string;
  title: string;
  category: string;
  tools: string;
  image: string;
  link: string;
  year: string;
  role: string;
  summary: string;
  highlights: string[];
  facts: ProjectFact[];
};

export const projects: Project[] = [
  {
    slug: "aqinode",
    title: "Aqinode",
    category: "Startup · Practical AI",
    tools: "LLM integrations, AI experiments, shipping useful products",
    image: "/images/aqinode.webp",
    link: "https://aqinode.com.ng",
    year: "2025 — now",
    role: "Founder · Product & engineering",
    summary:
      "Aqinode is a platform for testing AI ideas in production instead of in a notebook. Experiments run against real workflows, and the ones that survive get turned into small, useful products.",
    highlights: [
      "Runs live experiments against real user workflows, not curated demos.",
      "Turns validated experiments into shipped tools rather than parked prototypes.",
      "Pairs LLM features with fast, conventional web backends so they can actually be operated.",
    ],
    facts: [
      { value: "Live", label: "in production" },
      { value: "Founder", label: "product + build" },
      { value: "Next.js · PHP · Groq", label: "core stack" },
    ],
  },
  {
    slug: "kayla",
    title: "Kayla",
    category: "AI · Voice Assistant",
    tools: "Realtime speech, local memory, desktop control",
    image: "/images/kayla.webp",
    link: "https://github.com/olly-techie/kayla-the-assistant",
    year: "2025",
    role: "Solo build",
    summary:
      "A desktop voice assistant that handles everyday tasks through conversation instead of menus. Speech comes in, intent is resolved locally, and the reply is spoken back while context survives restarts.",
    highlights: [
      "Realtime speech in and spoken replies out, with no push-to-talk step.",
      "Local memory keeps context between sessions without a cloud account.",
      "Desktop control driven by conversation rather than fixed commands.",
    ],
    facts: [
      { value: "Realtime", label: "voice loop" },
      { value: "Local", label: "memory store" },
      { value: "Desktop", label: "control surface" },
    ],
  },
  {
    slug: "lanshare",
    title: "LANShare",
    category: "Web · File Sharing",
    tools: "Node.js, local WiFi, link and QR transfers",
    image: "/images/lanshare.webp",
    link: "https://github.com/olly-techie/lanshare",
    year: "2025",
    role: "Solo build",
    summary:
      "A small Node server that serves a drag-and-drop page over your local WiFi. Drop a file on one device, open it on any other with a link or a QR code — no cloud, no account, no upload queue.",
    highlights: [
      "One command starts a server other devices on the same network can use.",
      "Transfers finish over the local network, so size is limited by disk, not a plan.",
      "Link and QR handoff for devices where typing a URL is painful.",
    ],
    facts: [
      { value: "No cloud", label: "local only" },
      { value: "Link + QR", label: "handoff" },
      { value: "Node.js", label: "runtime" },
    ],
  },
  {
    slug: "lyrics-tui",
    title: "Lyrics-TUI",
    category: "CLI · Music",
    tools: "Python, terminal UI, synced LRC lyrics from LRCLIB",
    image: "/images/lyrics-tui.webp",
    link: "https://github.com/olly-techie/lyrics-tui",
    year: "2025",
    role: "Solo build",
    summary:
      "A Python terminal app that pulls synced LRC lyrics from LRCLIB and renders the current line as large ASCII art, with the next line dimmed underneath. Karaoke in the terminal, no browser involved.",
    highlights: [
      "Syncs to the playing track using timestamped LRC lines.",
      "Renders lyrics as terminal ASCII art, sized to the current window.",
      "Keeps the next line visible for pacing without giving the rest away.",
    ],
    facts: [
      { value: "Python", label: "language" },
      { value: "LRCLIB", label: "lyrics source" },
      { value: "TUI", label: "interface" },
    ],
  },
  {
    slug: "syncro",
    title: "Syncro",
    category: "Tools · Screen Mirroring",
    tools: "Wireless scrcpy mirroring, one shell script",
    image: "/images/syncro.webp",
    link: "https://github.com/olly-techie/syncro",
    year: "2025",
    role: "Solo build",
    summary:
      "Wireless Android screen mirroring wrapped in a single shell script. Plug in once to pair, unplug, and the phone screen lands on the desktop over WiFi with no extra configuration.",
    highlights: [
      "One script covers pairing and the wireless mirror session.",
      "Wraps scrcpy over adb so the flags live in one place.",
      "Built for a Linux desktop as the daily driver.",
    ],
    facts: [
      { value: "1 script", label: "setup" },
      { value: "scrcpy", label: "mirror engine" },
      { value: "Wireless", label: "over WiFi" },
    ],
  },
  {
    slug: "vibe-checker",
    title: "Vibe Checker",
    category: "Analytics",
    tools: "Checks AI output quality with a human in the loop",
    image: "/images/vibechecker.webp",
    link: "https://vibechecker-web.vercel.app",
    year: "2025",
    role: "Solo build",
    summary:
      "An analytics tool that separates thoughtful, human-led builds from low-effort AI output. It scores structure and semantics, then keeps a reviewer in the loop instead of pretending a model can judge alone.",
    highlights: [
      "Scores generated output on structure and semantic quality signals.",
      "Human review is part of the flow, not an afterthought.",
      "Built as a small web app so the results are shareable.",
    ],
    facts: [
      { value: "Human", label: "in the loop" },
      { value: "React · PHP", label: "stack" },
      { value: "Live", label: "on Vercel" },
    ],
  },
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
