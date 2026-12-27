import { ImageResponse } from 'next/og'
import { copy, profile } from '@/lib/profile'

export const alt = `${profile.name} — Software Engineer and Product Engineer`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const dynamic = 'force-static'

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#f5f2ea',
          color: '#16181c',
          padding: 72,
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: '#5d43e8' }}>
          <span>olayiwola builds · aqinode blueprint</span>
          <span>portfolio / {new Date().getFullYear()}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 40, color: '#676c75' }}>Software Engineer and Product Engineer</div>
          <div style={{ fontSize: 70, lineHeight: 1.02, letterSpacing: '-0.04em' }}>
            I build products,
          </div>
          <div style={{ fontSize: 70, lineHeight: 1.02, letterSpacing: '-0.04em' }}>
            and the infrastructure
          </div>
          <div style={{ fontSize: 70, lineHeight: 1.02, letterSpacing: '-0.04em' }}>
            under them.
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 22,
            color: '#676c75',
          }}
        >
          <span>{copy.philosophy}</span>
          <span
            style={{
              background: '#c4ee32',
              color: '#16181c',
              padding: '8px 16px',
              fontSize: 18,
            }}
          >
            {profile.status}
          </span>
        </div>
      </div>
    ),
    { ...size },
  )
}
