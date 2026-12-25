import { ImageResponse } from 'next/og'

export const alt = 'Olayiwola Abdullah - Software Engineer & AI Product Builder'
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
          background: '#0b0d10',
          color: '#e9e6df',
          padding: 72,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: '#ffb02e' }}>
          <span>olayiwolabuilds</span>
          <span>portfolio / {new Date().getFullYear()}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 84, lineHeight: 1.05 }}>Software Engineer</div>
          <div style={{ fontSize: 84, lineHeight: 1.05, color: '#8f97a3' }}>and AI product builder</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: '#8f97a3' }}>
          <span>Olayiwola Abdullah</span>
          <span>utc+1</span>
        </div>
      </div>
    ),
    { ...size }
  )
}
