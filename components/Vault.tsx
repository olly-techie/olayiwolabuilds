import Terminal from '@/components/Terminal'
import AgentPane from '@/components/AgentPane'
import { Reveal } from '@/components/motion'

const resources = [
  {
    tag: 'skills',
    title: 'Agent skills',
    body: 'Skills and plugins I actually build with — anti-slop design, agentic loops, and small tools that keep output honest.',
    href: 'https://github.com/olly-techie/anti-slop-design',
    action: 'Browse on GitHub',
  },
  {
    tag: 'templates',
    title: 'Templates & blueprints',
    body: 'Starter builds and generated sites, including an editorial magazine template built with Plorpy.',
    href: 'https://github.com/olly-techie/forma-editorial-magazine-aesthetic-with-swiss-type-precision-electric-lime-accen',
    action: 'See a starter',
  },
  {
    tag: 'demo',
    title: 'Dev OS',
    body: 'A slice of the keyboard-first browser desktop: run a command, switch agent states, inspect the shell.',
    href: 'https://github.com/olly-techie/dev-os',
    action: 'Open Dev OS repo',
  },
] as const

export default function Vault() {
  return (
    <section className="section" id="vault" aria-labelledby="vault-title">
      <div className="sec-head">
        <div>
          <p className="eyebrow">open bench</p>
          <h2 className="sec-title" id="vault-title">Vault</h2>
        </div>
        <span className="sec-meta">skills, templates &amp; a live demo</span>
      </div>
      <p className="section-lede">
        Things I reach for when building: agent skills, starter blueprints, and a working slice of Dev OS you can poke at.
      </p>

      <div className="vault-grid">
        {resources.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.05}>
            <article className="vault-card">
              <span className="vault-tag">{item.tag}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <a href={item.href} target="_blank" rel="noreferrer">
                {item.action} <span aria-hidden>↗</span>
              </a>
            </article>
          </Reveal>
        ))}
      </div>

      <div className="devos-frame">
        <div className="devos-bar">
          <div className="devos-lights" aria-hidden><i /><i /><i /></div>
          <span>dev-os / workspace 01</span>
          <span className="devos-hint">try: help · work · open pingix · stack</span>
        </div>
        <div className="devos-body">
          <Terminal />
          <AgentPane />
        </div>
      </div>
    </section>
  )
}
