import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const alt = 'Mateus Souza, Senior Web Developer'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OpengraphImage() {
  const photo = await readFile(join(process.cwd(), 'public/assets/profile-square.jpg'))
  const photoSrc = `data:image/jpeg;base64,${photo.toString('base64')}`

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '80px',
          background: '#1c1c22',
          color: '#ffffff',
          fontFamily: 'monospace',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ fontSize: 30, color: '#00ff99' }}>Senior Web Developer</div>
          <div style={{ fontSize: 80, fontWeight: 700, display: 'flex' }}>
            Mateus Souza<span style={{ color: '#00ff99' }}>.</span>
          </div>
          <div style={{ fontSize: 32, color: 'rgba(255,255,255,0.7)' }}>
            React · Next.js · TypeScript · AI
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          width={320}
          height={320}
          alt=""
          style={{ borderRadius: 9999, border: '6px solid #00ff99', objectFit: 'cover' }}
        />
      </div>
    ),
    size
  )
}
