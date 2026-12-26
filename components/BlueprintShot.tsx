import type { Shot, BlueprintFrame } from '@/lib/projects'

const frameNames: Record<BlueprintFrame, string> = {
  'kayla-cli': 'terminal session',
  'kayla-context': 'shell workflow',
  'julian-bridge': 'bridge architecture',
  'julian-endpoint': 'responses api',
  'syncro-pair': 'wireless pairing',
  'syncro-stream': 'scrcpy mirror',
  'lyrics-ascii': 'ascii lyrics',
  'lyrics-sync': 'playback sync',
  'battery-health': 'battery report',
  'battery-cycles': 'wear & cycles',
  'cleanup-scan': 'disk scan',
  'cleanup-report': 'dry-run summary',
  'repo-terminal': 'repository preview',
  'repo-meta': 'project overview',
  'aqinode-constellation': 'product map',
  'aqinode-surfaces': 'surfaces',
}

function Lines({ rows }: { rows: readonly string[] }) {
  return (
    <div className="bp-lines">
      {rows.map((row, i) => (
        <div className="bp-line" key={i}>
          <span className="bp-line-no">{String(i + 1).padStart(2, '0')}</span>
          <span>{row}</span>
        </div>
      ))}
    </div>
  )
}

function FrameContent({ frame, name }: { frame: BlueprintFrame; name: string }) {
  switch (frame) {
    case 'kayla-cli':
      return (
        <Lines
          rows={[
            '$ kayla',
            '[mic] listening... speak a command',
            'voice> "check why my service exited with code 1"',
            '· reading journalctl -u app.service --no-pager -n 20',
            '· missing PORT fallback in startup config',
            '→ answered hands-free, right inside your terminal',
          ]}
        />
      )
    case 'kayla-context':
      return (
        <div className="bp-split">
          <div className="bp-stack">
            <span className="bp-label">{name.toLowerCase()} / surface</span>
            <div className="bp-row"><span>input</span><span className="bp-pass">voice + shell</span></div>
            <div className="bp-row"><span>runtime</span><span className="bp-pass">python</span></div>
            <div className="bp-row"><span>browser tabs</span><span className="bp-flag">0</span></div>
          </div>
          <div className="bp-stack">
            <span className="bp-label">hands-free flow</span>
            <div className="bp-box">
              <span>{name}</span>
              <small>voice-controlled in your shell</small>
            </div>
          </div>
        </div>
      )
    case 'julian-bridge':
      return (
        <div className="bp-split">
          <div className="bp-stack">
            <span className="bp-label">request path</span>
            <div className="bp-row"><span>Codex CLI / client</span><span className="bp-flag">→</span></div>
            <div className="bp-row"><span>{name} (Node)</span><span className="bp-pass">0 deps</span></div>
            <div className="bp-row"><span>OkeyMeta/Julian</span><span className="bp-pass">connected</span></div>
          </div>
          <div className="bp-stack">
            <span className="bp-label">compatibility</span>
            <div className="bp-box">
              <span>OpenAI Responses API</span>
              <small>plain Node HTTP bridge</small>
            </div>
          </div>
        </div>
      )
    case 'julian-endpoint':
      return (
        <Lines
          rows={[
            '$ node server.js',
            'julian-proxy listening on http://127.0.0.1:8787',
            'POST /v1/responses  200 OK',
            '  upstream: OkeyMeta/Julian',
            '  dependencies: 0',
            '  clients: Codex CLI & Responses API tools',
          ]}
        />
      )
    case 'syncro-pair':
      return (
        <Lines
          rows={[
            '$ syncro',
            '→ discovering Android device over Wi-Fi...',
            '· adb connect <device-ip>:5555',
            '· wireless session established',
            '→ launching scrcpy mirror',
            'status: connected · no USB cable',
          ]}
        />
      )
    case 'syncro-stream':
      return (
        <div className="bp-split">
          <div className="bp-stack">
            <span className="bp-label">pipeline</span>
            <div className="bp-row"><span>transport</span><span className="bp-pass">Wi-Fi / ADB</span></div>
            <div className="bp-row"><span>mirroring</span><span className="bp-pass">scrcpy</span></div>
            <div className="bp-row"><span>platform</span><span className="bp-pass">Linux</span></div>
          </div>
          <div className="bp-stack">
            <span className="bp-label">session</span>
            <div className="bp-box">
              <span>{name}</span>
              <small>fast, lightweight, shell-first</small>
            </div>
          </div>
        </div>
      )
    case 'lyrics-ascii':
      return (
        <Lines
          rows={[
            '╔════════════════════════════════════╗',
            '║  ♪  LYRICS-TUI · NOW PLAYING       ║',
            '║  ██╗     ██╗   ██╗██████╗          ║',
            '║  ██║     ╚██╗ ██╔╝██╔══██╗         ║',
            '║  ███████╗ ╚████╔╝ ██████╔╝         ║',
            '╚════════════════════════════════════╝',
          ]}
        />
      )
    case 'lyrics-sync':
      return (
        <div className="bp-stack bp-center">
          <span className="bp-label">{name} / live track sync</span>
          <div className="bp-box">
            <span>synced ASCII lyrics</span>
            <small>python terminal ui</small>
          </div>
          <div className="bp-row"><span>player state</span><span className="bp-pass">playing</span></div>
          <div className="bp-row"><span>timing</span><span className="bp-pass">synced</span></div>
        </div>
      )
    case 'battery-health':
      return (
        <Lines
          rows={[
            '$ battery-report-linux',
            'SYSTEM   Linux · Fedora-first, distro-portable',
            'REPORT   powercfg /batteryreport style output',
            'SOURCE   /sys/class/power_supply/BAT*',
            'OUTPUT   design capacity · full charge · wear %',
            'deps: standard shell tools',
          ]}
        />
      )
    case 'battery-cycles':
      return (
        <div className="bp-split">
          <div className="bp-stack">
            <span className="bp-label">metrics</span>
            <div className="bp-row"><span>design capacity</span><span className="bp-pass">read</span></div>
            <div className="bp-row"><span>full charge</span><span className="bp-pass">read</span></div>
            <div className="bp-row"><span>cycle count</span><span className="bp-pass">reported</span></div>
          </div>
          <div className="bp-stack">
            <span className="bp-label">output</span>
            <div className="bp-box">
              <span>{name}</span>
              <small>portable Linux battery report</small>
            </div>
          </div>
        </div>
      )
    case 'cleanup-scan':
      return (
        <Lines
          rows={[
            '$ mad-cleanup --dry-run',
            'SCAN   package caches        inspecting',
            'SCAN   old system logs       inspecting',
            'SCAN   stale temp files      inspecting',
            'MODE   dry-run (safe · nothing removed yet)',
            'run without --dry-run after reviewing summary',
          ]}
        />
      )
    case 'cleanup-report':
      return (
        <div className="bp-split">
          <div className="bp-stack">
            <span className="bp-label">safety checks</span>
            <div className="bp-row"><span>dry-run preview</span><span className="bp-pass">enabled</span></div>
            <div className="bp-row"><span>critical paths</span><span className="bp-pass">protected</span></div>
            <div className="bp-row"><span>shell utility</span><span className="bp-pass">Linux</span></div>
          </div>
          <div className="bp-stack">
            <span className="bp-label">maintenance</span>
            <div className="bp-box">
              <span>{name}</span>
              <small>reclaim space without breaking</small>
            </div>
          </div>
        </div>
      )
    case 'repo-terminal':
      return (
        <Lines
          rows={[
            `$ gh repo view olly-techie/${name.toLowerCase()}`,
            `REPO     ${name}`,
            'VIS      public · open source',
            'SYNC     pinned on github.com/olly-techie',
            'META     live stats via GitHub API',
          ]}
        />
      )
    case 'repo-meta':
      return (
        <div className="bp-stack bp-center">
          <span className="bp-label">github / pinned</span>
          <div className="bp-box">
            <span>{name}</span>
            <small>synced automatically from profile pins</small>
          </div>
          <div className="bp-row"><span>visibility</span><span className="bp-pass">public</span></div>
          <div className="bp-row"><span>order</span><span className="bp-pass">pin order</span></div>
        </div>
      )
    case 'aqinode-constellation':
      return (
        <div className="bp-map">
          <div className="bp-node bp-node-center">{name}</div>
          <div className="bp-node bp-node-a">Pingix <i>live</i></div>
          <div className="bp-node bp-node-b">Relayr <i>on build</i></div>
          <div className="bp-node bp-node-c">tools &amp; infra</div>
          <svg className="bp-wires" viewBox="0 0 600 280" preserveAspectRatio="none" aria-hidden>
            <path d="M300 140 L120 60 M300 140 L480 70 M300 140 L480 220 M300 140 L120 220" />
          </svg>
        </div>
      )
    case 'aqinode-surfaces':
      return (
        <div className="bp-surfaces">
          {[
            { label: 'products', items: ['Pingix', 'Relayr'] },
            { label: 'tools', items: ['Kayla', 'Syncro'] },
            { label: 'infrastructure', items: ['gateway', 'RAG'] },
          ].map((column) => (
            <div className="bp-surface" key={column.label}>
              <span className="bp-label">{column.label}</span>
              {column.items.map((item) => <div className="bp-row" key={item}><span>{item}</span></div>)}
            </div>
          ))}
        </div>
      )
  }
}

const shotDimensions: Record<string, { width: number; height: number }> = {
  '/work/aqinode-pingix.png': { width: 1366, height: 768 },
  '/work/aqinode-og.jpg': { width: 1200, height: 630 },
  '/work/pingix-og.png': { width: 1200, height: 630 },
}

/** Real capture when available, otherwise a designed terminal/blueprint frame
 *  labelled with the project name. Never a TODO placeholder. */
export default function BlueprintShot({
  shot,
  projectName,
  index,
}: {
  shot: Shot
  projectName: string
  index: number
}) {
  if (shot.src) {
    const dims = shotDimensions[shot.src]
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={shot.src}
        alt={shot.alt}
        width={dims?.width}
        height={dims?.height}
        loading="lazy"
        decoding="async"
        className="story-shot-img"
        data-parallax-shot
      />
    )
  }

  return (
    <div className="blueprint" role="img" aria-label={shot.alt} data-frame={shot.blueprint}>
      <div className="blueprint-chrome">
        <span className="bp-lights" aria-hidden><i /><i /><i /></span>
        <span className="bp-chrome-name">{projectName.toLowerCase()} / {shot.blueprint ? frameNames[shot.blueprint] : 'blueprint'}</span>
        <span className="bp-fig">fig.0{index + 1}</span>
      </div>
      <div className="blueprint-canvas" data-parallax-shot>
        <div className="blueprint-content">
          {shot.blueprint && <FrameContent frame={shot.blueprint} name={projectName} />}
        </div>
        <span className="blueprint-watermark" aria-hidden>{projectName}</span>
      </div>
    </div>
  )
}
