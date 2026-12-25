export type Note = {
  slug: string
  title: string
  dek: string
  tag: string
  readTime: string
  body: string[]
}

/** Three starter notes in Olly's voice, drawn from the brief's own positions. */
export const notes: Note[] = [
  {
    slug: 'the-first-impression-and-the-last-10-percent',
    title: 'The first impression and the last 10%',
    dek: 'Loading states, empty states, and what happens when the API dies at 2am.',
    tag: 'craft',
    readTime: '2 min',
    body: [
      'Most of a product is easy to demo. The first impression and the last 10% are what decide whether someone trusts it.',
      'I care about the first impression because that is where a product either feels like someone was paying attention or it does not. I care about the last 10% because that is where the real work hides: loading states, empty states, error copy, and what happens when the API dies at 2am.',
      'Fast interfaces are part of the same thing. Speed is not a benchmark, it is a way of respecting the person on the other side of the screen — especially when the network is doing its worst.',
    ],
  },
  {
    slug: 'a-swarm-of-free-coding-agents',
    title: 'A swarm of free coding agents',
    dek: 'From Nigeria, on Linux, with agents that talk to each other.',
    tag: 'agents',
    readTime: '2 min',
    body: [
      'I build from Nigeria, on Linux, with a swarm of free coding agents. That constraint shapes how I work more than any trend does.',
      'When several agents are running in different terminals, the problem stops being writing code and becomes coordination. Aqilink came out of that: discover running sessions, connect two to N of them, and let them pass context without me acting as the bus.',
      'The point is not to have more agents. It is to make the phases visible and the failure modes honest — working, blocked, idle — so I always know what is actually happening.',
    ],
  },
  {
    slug: 'systems-that-stay-up-when-the-network-doesnt',
    title: 'Systems that stay up when the network doesn’t',
    dek: 'Practical AI and local-first tools built for real connections.',
    tag: 'engineering',
    readTime: '2 min',
    body: [
      'A product that only works on a perfect connection is a demo, not a tool. Building from Lagos–Ife makes that obvious very quickly.',
      'That is why I like local-first surfaces: a browser desktop that keeps your files in IndexedDB, a CLI broker that fails open when the daemon is down, a shell that still answers after a reload.',
      'Practical AI is the same discipline. Pick the job, not the provider; give the user evidence instead of vibes; and make sure the thing still does something useful when the network drops.',
    ],
  },
]

export function getNote(slug: string): Note | undefined {
  return notes.find((n) => n.slug === slug)
}
