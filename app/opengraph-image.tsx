import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { ImageResponse } from 'next/og'
import { copy, profile } from '@/lib/profile'

export const alt = `${profile.handle} — ${profile.role}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const dynamic = 'force-static'

async function getPingixPreview(): Promise<string | null> {
  try {
    const file = await readFile(resolve(process.cwd(), 'public/work/aqinode-pingix.png'))
    return `data:image/png;base64,${file.toString('base64')}`
  } catch {
    return null
  }
}

export default async function OpengraphImage() {
  const pingixSrc = await getPingixPreview()

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#111318',
          backgroundImage:
            'radial-gradient(circle at 18% 12%, rgba(93, 67, 232, 0.28), transparent 42%), radial-gradient(circle at 86% 88%, rgba(196, 238, 50, 0.14), transparent 38%)',
          padding: '44px 52px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* macOS browser window */}
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            background: '#f5f2ea',
            borderRadius: 18,
            border: '1px solid rgba(255, 255, 255, 0.16)',
            boxShadow: '0 32px 72px rgba(0, 0, 0, 0.55)',
            overflow: 'hidden',
          }}
        >
          {/* macOS title / address bar */}
          <div
            style={{
              height: 46,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#ebe6da',
              borderBottom: '1px solid #d7d1c3',
              padding: '0 18px',
            }}
          >
            {/* Traffic light dots */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: 120 }}>
              <div style={{ width: 12, height: 12, borderRadius: 999, background: '#ff5f57' }} />
              <div style={{ width: 12, height: 12, borderRadius: 999, background: '#febc2e' }} />
              <div style={{ width: 12, height: 12, borderRadius: 999, background: '#28c840' }} />
            </div>

            {/* URL bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                width: 440,
                height: 28,
                borderRadius: 8,
                background: '#f9f7f2',
                border: '1px solid #d7d1c3',
                fontSize: 13,
                color: '#4e535c',
              }}
            >
              <span style={{ color: '#28c840', fontSize: 11 }}>●</span>
              <span>olayiwolabuilds.aqinode.com.ng</span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                width: 120,
                fontSize: 12,
                color: '#676c75',
              }}
            >
              <span>{profile.handle}</span>
            </div>
          </div>

          {/* Desktop viewport */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '38px 46px 32px',
              color: '#16181c',
            }}
          >
            {/* Mini nav row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 13,
                color: '#5d43e8',
              }}
            >
              <span style={{ fontWeight: 700, letterSpacing: '-0.02em', color: '#16181c' }}>
                OlayiwolaBuilds
              </span>
              <div style={{ display: 'flex', gap: 22, color: '#676c75', fontSize: 13 }}>
                <span>Work</span>
                <span>Writing</span>
                <span>About</span>
                <span>Vault</span>
              </div>
            </div>

            {/* Two-column hero */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 36,
                marginTop: 6,
              }}
            >
              {/* Left copy */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  width: 560,
                }}
              >
                <div style={{ fontSize: 28, color: '#676c75', marginBottom: 8 }}>
                  I&apos;m OlayiwolaBuilds.
                </div>
                <div
                  style={{
                    fontSize: 52,
                    fontWeight: 600,
                    lineHeight: 1.03,
                    letterSpacing: '-0.04em',
                    color: '#16181c',
                  }}
                >
                  I build AI products,
                </div>
                <div
                  style={{
                    fontSize: 52,
                    fontWeight: 600,
                    lineHeight: 1.03,
                    letterSpacing: '-0.04em',
                    color: '#16181c',
                  }}
                >
                  and the infrastructure
                </div>
                <div
                  style={{
                    fontSize: 52,
                    fontWeight: 600,
                    lineHeight: 1.03,
                    letterSpacing: '-0.04em',
                    color: '#16181c',
                  }}
                >
                  under them.
                </div>
                <div
                  style={{
                    fontSize: 16,
                    lineHeight: 1.45,
                    color: '#5a5f68',
                    marginTop: 18,
                  }}
                >
                  {copy.hero.sub}
                </div>
                <div style={{ display: 'flex', gap: 12, marginTop: 22 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      background: '#16181c',
                      color: '#f5f2ea',
                      padding: '10px 18px',
                      borderRadius: 6,
                      fontSize: 14,
                    }}
                  >
                    See the work ↓
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      border: '1px solid #c9c3b5',
                      color: '#16181c',
                      padding: '10px 18px',
                      borderRadius: 6,
                      fontSize: 14,
                    }}
                  >
                    Book a call ↗
                  </div>
                </div>
              </div>

              {/* Right visual card */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  width: 390,
                  background: '#ffffff',
                  borderRadius: 12,
                  border: '1px solid #d7d1c3',
                  overflow: 'hidden',
                  boxShadow: '0 14px 30px rgba(22, 24, 28, 0.08)',
                }}
              >
                <div
                  style={{
                    height: 28,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: '#ebe6da',
                    borderBottom: '1px solid #d7d1c3',
                    padding: '0 12px',
                    fontSize: 11,
                    color: '#5a5f68',
                  }}
                >
                  <div style={{ display: 'flex', gap: 5 }}>
                    <div style={{ width: 7, height: 7, borderRadius: 999, background: '#ff5f57' }} />
                    <div style={{ width: 7, height: 7, borderRadius: 999, background: '#febc2e' }} />
                    <div style={{ width: 7, height: 7, borderRadius: 999, background: '#28c840' }} />
                  </div>
                  <span>pingix.aqinode.com.ng</span>
                  <span style={{ color: '#2b8a3e', fontWeight: 700 }}>live</span>
                </div>
                {pingixSrc ? (
                  <img
                    src={pingixSrc}
                    alt="Pingix preview"
                    width={390}
                    height={210}
                    style={{ objectFit: 'cover', objectPosition: 'top center' }}
                  />
                ) : (
                  <div
                    style={{
                      width: 390,
                      height: 210,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center',
                      background: '#16181c',
                      color: '#f5f2ea',
                      fontSize: 22,
                    }}
                  >
                    Pingix · live today
                  </div>
                )}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 14px',
                    background: '#f9f7f2',
                    borderTop: '1px solid #e2dccf',
                    fontSize: 12,
                    color: '#4e535c',
                  }}
                >
                  <span style={{ fontWeight: 600, color: '#16181c' }}>Aqinode</span>
                  <span>the AI layer, built in Nigeria</span>
                </div>
              </div>
            </div>

            {/* Bottom proof strip */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderTop: '1px solid #d7d1c3',
                paddingTop: 14,
                fontSize: 13,
                color: '#5a5f68',
              }}
            >
              <div style={{ display: 'flex', gap: 20 }}>
                <span>Kayla</span>
                <span>Julian Proxy</span>
                <span>Syncro</span>
                <span>lyrics-tui</span>
                <span>battery-report-linux</span>
                <span>mad-cleanup</span>
              </div>
              <span
                style={{
                  background: '#c4ee32',
                  color: '#16181c',
                  padding: '5px 12px',
                  borderRadius: 4,
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {profile.status}
              </span>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  )
}
