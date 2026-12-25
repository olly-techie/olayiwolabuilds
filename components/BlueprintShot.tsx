import type { Shot, BlueprintFrame } from '@/lib/projects'

const frameNames: Record<BlueprintFrame, string> = {
  audit: 'audit / findings',
  constellation: 'product map',
  cli: 'session scan',
  broker: 'local broker',
  'session-graph': 'session graph',
  brief: 'plain-words brief',
  phases: 'visible phases',
  preview: 'live preview',
  gateway: 'gateway',
  router: 'job routing',
  endpoint: 'api surface',
  surfaces: 'surfaces',
  desktop: 'workspaces',
  shell: 'devsh',
  panes: 'agent panes',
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
    case 'audit':
      return (
        <div className="bp-split">
          <div className="bp-stack">
            <span className="bp-label">checks / evidence</span>
            {['robots.txt', 'redirects', 'HTTP responses', 'structured data', 'AI access'].map((item, i) => (
              <div className="bp-row" key={item}>
                <span>{item}</span>
                <span className={i === 1 || i === 4 ? 'bp-flag' : 'bp-pass'}>
                  {i === 1 || i === 4 ? 'fix' : 'ok'}
                </span>
              </div>
            ))}
          </div>
          <div className="bp-score">
            <span className="bp-label">score delta</span>
            <strong>68 <span aria-hidden>→</span> 84</strong>
            <span className="bp-note">fix applied · verified</span>
          </div>
        </div>
      )
    case 'constellation':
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
    case 'cli':
      return (
        <Lines
          rows={[
            '$ aqilink ls',
            'SESSION        AGENT      PROJECT',
            'claude-4210    claude     aqinode',
            'codex-1882     codex      aqilink',
            'opencode-903   opencode   dev-os',
            '3 running sessions detected',
          ]}
        />
      )
    case 'broker':
      return (
        <div className="bp-stack bp-center">
          <span className="bp-label">$ aqilink daemon</span>
          <div className="bp-box">
            <span>local broker</span>
            <small>$XDG_RUNTIME_DIR/aqilink/aqilink.sock</small>
          </div>
          <div className="bp-row"><span>heartbeat</span><span className="bp-pass">ok</span></div>
          <div className="bp-row"><span>if daemon down</span><span className="bp-flag">fail open</span></div>
        </div>
      )
    case 'session-graph':
      return (
        <div className="bp-map">
          <div className="bp-node bp-node-a">claude-4210</div>
          <div className="bp-node bp-node-center">{name}</div>
          <div className="bp-node bp-node-b">codex-1882</div>
          <div className="bp-node bp-node-c">opencode-903</div>
          <svg className="bp-wires" viewBox="0 0 600 280" preserveAspectRatio="none" aria-hidden>
            <path d="M120 70 L300 140 M120 220 L300 140 M480 70 L300 140 M480 220 L300 140" />
          </svg>
        </div>
      )
    case 'brief':
      return (
        <div className="bp-stack">
          <span className="bp-label">plain-words brief</span>
          <div className="bp-prompt">
            “A fast site for a small studio. Clear type, a project grid, and a contact line.”
            <span className="bp-caret" aria-hidden />
          </div>
          <div className="bp-row"><span>input</span><span className="bp-pass">one brief</span></div>
        </div>
      )
    case 'phases':
      return (
        <div className="bp-phases">
          {['orient', 'plan', 'build', 'verify'].map((phase, i) => (
            <div className="bp-phase" key={phase}>
              <span className="bp-label">0{i + 1} / {phase}</span>
              <span className="bp-meter"><i style={{ width: `${[100, 100, 68, 18][i]}%` }} /></span>
            </div>
          ))}
        </div>
      )
    case 'preview':
      return (
        <div className="bp-browser">
          <div className="bp-browser-bar"><span /><span /><span /><small>{name.toLowerCase()}.preview</small></div>
          <div className="bp-browser-body">
            <div className="bp-hero-block" />
            <div className="bp-cards"><span /><span /><span /></div>
          </div>
        </div>
      )
    case 'gateway':
      return (
        <div className="bp-stack bp-center">
          <span className="bp-label">one compatible front door</span>
          <div className="bp-box"><span>OpenAI-compatible API</span><small>/v1/chat/completions</small></div>
          <div className="bp-row"><span>swapping models</span><span className="bp-pass">no app rewrite</span></div>
        </div>
      )
    case 'router':
      return (
        <div className="bp-split">
          <div className="bp-stack">
            <span className="bp-label">pick the job</span>
            <div className="bp-row"><span>reasoning</span><span className="bp-flag">→</span></div>
            <div className="bp-row"><span>fast replies</span><span className="bp-flag">→</span></div>
            <div className="bp-row"><span>cheap batch</span><span className="bp-flag">→</span></div>
          </div>
          <div className="bp-stack">
            <span className="bp-label">routing layer</span>
            <div className="bp-box"><span>{name}</span><small>provider chosen per job</small></div>
          </div>
        </div>
      )
    case 'endpoint':
      return (
        <Lines
          rows={[
            'POST /v1/chat/completions',
            '{',
            '  "model": "job:reasoning",',
            '  "messages": [ ... ]',
            '}',
            '→ provider picked behind the gateway',
          ]}
        />
      )
    case 'surfaces':
      return (
        <div className="bp-surfaces">
          {[
            { label: 'products', items: ['Pingix', 'Relayr'] },
            { label: 'tools', items: ['Aqilink', 'CLI'] },
            { label: 'infrastructure', items: ['gateway', 'RAG'] },
          ].map((column) => (
            <div className="bp-surface" key={column.label}>
              <span className="bp-label">{column.label}</span>
              {column.items.map((item) => <div className="bp-row" key={item}><span>{item}</span></div>)}
            </div>
          ))}
        </div>
      )
    case 'desktop':
      return (
        <div className="bp-browser">
          <div className="bp-browser-bar"><span /><span /><span /><small>{name.toLowerCase()} / workspace 01</small></div>
          <div className="bp-browser-body bp-desktop-body">
            <div className="bp-window"><small>terminal</small></div>
            <div className="bp-window bp-window-alt"><small>editor</small></div>
            <div className="bp-dock"><i /><i /><i /><i /></div>
          </div>
        </div>
      )
    case 'shell':
      return (
        <Lines
          rows={[
            '$ devsh',
            'tree /',
            'cat README.md',
            'echo hi > notes/greeting.txt',
            'open editor notes/today.md',
            'theme nord',
            'persisted in IndexedDB',
          ]}
        />
      )
    case 'panes':
      return (
        <div className="bp-panes">
          {[
            { state: 'working', detail: 'orient → plan → small verified step' },
            { state: 'blocked', detail: 'waiting on a decision' },
            { state: 'idle', detail: 'ready for the next task' },
          ].map((pane) => (
            <div className="bp-pane" key={pane.state} data-state={pane.state}>
              <span className="bp-label"><i /> {pane.state}</span>
              <small>{pane.detail}</small>
            </div>
          ))}
        </div>
      )
  }
}

/** Real capture when available, otherwise a designed Aqinode-blueprint frame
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
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={shot.src}
        alt={shot.alt}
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
