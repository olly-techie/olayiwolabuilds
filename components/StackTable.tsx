import { profile } from '@/lib/profile'

export default function StackTable() {
  return (
    <div className="stack-table">
      {profile.stack.map((row) => (
        <div className="stack-row" key={row.group}>
          <span className="stack-group">{row.group.toLowerCase()}</span>
          <span className="stack-items">
            {row.items.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </span>
        </div>
      ))}
    </div>
  )
}
