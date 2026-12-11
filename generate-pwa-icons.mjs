import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const input = 'src/assets/logo.svg'
const output = 'public'

await mkdir(output, { recursive: true })

const icons = [
  { name: 'pwa-192x192.png', size: 192 },
  { name: 'pwa-512x512.png', size: 512 },
  { name: 'pwa-maskable-512x512.png', size: 512 },
  { name: 'apple-touch-icon.png', size: 180 },
]

for (const icon of icons) {
  await sharp(input)
    .resize(icon.size, icon.size)
    .png()
    .toFile(`${output}/${icon.name}`)

  console.log(`Berhasil dibuat: ${icon.name} (${icon.size}x${icon.size})`)
}
