export type Project = {
  slug: string
  name: string
  tagline: string
  summary: string
  stack: string[]
  status: string
  url?: string
  image?: string
  problem: string
  build: string[]
  ships: string[]
}

export const projects: Project[] = [
  {
    slug: 'aqinode',
    name: 'Aqinode',
    tagline: 'AI ideas tested in production, not notebooks',
    summary:
      'A platform for testing AI ideas in production and turning the good ones into useful products.',
    stack: ['TypeScript', 'Gemini', 'Groq', 'OpenRouter', 'RAG'],
    status: 'Live',
    url: 'https://aqinode.com.ng',
    image: '/work/aqinode.jpg',
    problem:
      'Most AI demos die at the notebook stage: the prompt works in isolation, then falls apart against real inputs. Aqinode exists to close that gap. Ideas are wired into live workflows first, and only the ones that hold up get turned into products.',
    build: [
      'The engineering bet is model independence. Gemini, Groq, OpenRouter and OkeyMeta\u2019s Julian sit behind one OpenAI-compatible interface, so a model can be swapped for cost, latency or quality without rewriting product code.',
      'Retrieval is applied where an answer needs grounding, not as decoration. What started as a set of experiments is now the umbrella for the products I ship, running in production.',
    ],
    ships: [
      'Runs live experiments against real user workflows, not curated demos.',
      'Model-agnostic LLM plumbing behind one OpenAI-compatible interface.',
      'RAG and grounded prompts where an answer needs a source, not a guess.',
    ],
  },
  {
    slug: 'kayla',
    name: 'Kayla',
    tagline: 'A desktop voice assistant that remembers',
    summary:
      'Desktop voice assistant with realtime speech, local memory that survives restarts, and conversational control of the desktop.',
    stack: ['Realtime speech', 'Local memory', 'Desktop control'],
    status: 'Shipped',
    image: '/work/kayla.jpg',
    problem:
      'Voice assistants usually fail in the gap between hearing a request and acting on it. Kayla keeps that loop local: audio is transcribed in real time, intent is resolved on the machine, and the reply is spoken back without a push-to-talk step.',
    build: [
      'Memory is what makes it feel less like a demo. Context is persisted locally between sessions, so a follow-up question does not restart the conversation, and no transcript has to leave the computer to make that work.',
      'The result is a desktop assistant driven by conversation instead of a menu of fixed commands.',
    ],
    ships: [
      'Realtime speech in and spoken replies out, with no push-to-talk step.',
      'Local memory keeps context between sessions without a cloud account.',
      'Desktop control driven by conversation rather than fixed commands.',
    ],
  },
  {
    slug: 'frontier-workflow',
    name: 'Frontier Workflow',
    tagline: 'Frontier-model work habits for coding agents',
    summary:
      'An Agent Skill that makes coding agents orient, plan, build in small verified steps, and prove their work with real commands instead of claiming it should work.',
    stack: ['Agent Skill', 'SKILL.md', 'Bash'],
    status: 'Shipped',
    url: 'https://github.com/olly-techie/frontier-workflow',
    image: '/work/frontier-workflow.jpg',
    problem:
      'Coding agents tend to jump straight into editing: no orienting in the repo, no plan for risky changes, and a "this should work" at the end instead of a test run. The failure is process, not intelligence — the habits that make frontier models reliable on real tasks are missing from the prompt.',
    build: [
      'Frontier Workflow captures that process as a SKILL.md the agent loads when a coding task is detected: orient, clarify, plan, then build in small verified steps and debug by root cause. Detail lives in on-demand references — debugging playbook, testing strategy, security and review checklists — so context stays small until it is needed.',
      'Deterministic shell scripts do the parts instructions alone cannot be trusted with: orient.sh snapshots the repo, verify.sh runs the project\u2019s lint, typecheck, tests and build without installing anything, and secrets_scan.sh catches leaked keys before a commit. A condensed AGENTS.md ships for tools without skills support, and evals/evals.json tests whether the prompts actually change agent behaviour.',
    ],
    ships: [
      'Scales process to the task: typo fixes stay light, risky changes pause for a plan.',
      'Works in opencode, Claude Code and other SKILL.md agents, with a condensed AGENTS.md fallback.',
      'Tested like code: eval prompts with assertions, plus shellcheck and link-check CI.',
    ],
  },
  {
    slug: 'lanshare',
    name: 'LANShare',
    tagline: 'Send a file without leaving your network',
    summary:
      'One-command Node.js server for sending files over local WiFi, with link and QR handoff. No cloud, no account, no upload queue.',
    stack: ['Node.js', 'Local WiFi', 'QR handoff'],
    status: 'Shipped',
    image: '/work/lanshare.jpg',
    problem:
      'Sending a file between two devices on the same desk should not involve uploading it to someone else\u2019s server. LANShare starts a small Node server that serves a drag-and-drop page to everything on the local WiFi.',
    build: [
      'Transfer speed is bounded by the router rather than a data plan, and nothing leaves the network. Because typing a private IP address on a phone is miserable, every upload also produces a link and a QR code for the other device.',
      'One command to start, one drop to send, no account anywhere in the flow.',
    ],
    ships: [
      'One command starts a server other devices on the same network can use.',
      'Transfers finish over the local network, so size is limited by disk, not a plan.',
      'Link and QR handoff for devices where typing a URL is painful.',
    ],
  },
  {
    slug: 'lyrics-tui',
    name: 'Lyrics-TUI',
    tagline: 'Karaoke in the terminal',
    summary:
      'Python terminal app that syncs LRC lyrics from LRCLIB and renders the current line as large ASCII art.',
    stack: ['Python', 'Terminal UI', 'LRCLIB'],
    status: 'Shipped',
    image: '/work/lyrics-tui.jpg',
    problem:
      'Lyrics apps assume a browser is acceptable. Lyrics-TUI assumes the terminal is where you already are: it fetches timestamped LRC lyrics from LRCLIB and follows the playing track line by line.',
    build: [
      'The current line is rendered as large ASCII art sized to the window, with the next line dimmed underneath. It stays readable at a glance without losing your place, and without giving the rest of the song away.',
      'It is a deliberately small Python tool: one job, done inside the interface the listener is already using.',
    ],
    ships: [
      'Syncs to the playing track using timestamped LRC lines.',
      'Renders lyrics as terminal ASCII art, sized to the current window.',
      'Keeps the next line visible for pacing without giving the rest away.',
    ],
  },
  {
    slug: 'syncro',
    name: 'Syncro',
    tagline: 'Wireless screen mirroring in one script',
    summary:
      'Wraps wireless Android screen mirroring in a single Bash script: pair once over USB, then mirror with scrcpy over WiFi on a Linux desktop.',
    stack: ['Bash', 'scrcpy', 'adb'],
    status: 'Shipped',
    image: '/work/syncro.jpg',
    problem:
      'scrcpy is excellent, and its wireless setup is a pile of adb flags nobody remembers. Syncro reduces the whole process to one Bash script: plug the phone in once to pair, unplug, and the screen appears on the desktop over WiFi.',
    build: [
      'Keeping the flags in a single place means the pairing sequence and the mirror session cannot drift apart, and reconnecting a known device is one command.',
      'It was built for a Linux desktop used as a daily driver, where starting a mirroring session should be a reflex rather than a research project.',
    ],
    ships: [
      'One script covers pairing and the wireless mirror session.',
      'Wraps scrcpy over adb so the flags live in one place.',
      'Built for a Linux desktop as the daily driver.',
    ],
  },
]

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}
