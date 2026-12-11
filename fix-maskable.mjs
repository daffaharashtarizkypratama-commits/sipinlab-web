import sharp from 'sharp'

const size = 512
const logoSize = 320

const logo = await sharp('src/assets/logo.svg')
  .resize(logoSize, logoSize)
  .png()
  .toBuffer()

await sharp({
  create: {
    width: size,
    height: size,
    channels: 4,
    background: '#0e7c66',
  },
})
  .composite([{ input: logo, gravity: 'centre' }])
  .png()
  .toFile('public/pwa-maskable-512x512.png')

console.log('Ikon maskable berhasil diperbarui dengan safe zone.')
