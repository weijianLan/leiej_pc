const fs = require('fs')
const path = require('path')

const projectRoot = path.resolve(__dirname, '..')
const outputRoot = path.join(projectRoot, 'nuxt-dist')
const files = ['robots.txt', 'sitemap.xml']

if (!fs.existsSync(outputRoot)) {
  throw new Error(`Nuxt build output was not found: ${outputRoot}`)
}

for (const file of files) {
  const source = path.join(projectRoot, 'static', file)
  const destination = path.join(outputRoot, file)

  if (!fs.existsSync(source)) {
    throw new Error(`Static SEO file was not found: ${source}`)
  }

  fs.copyFileSync(source, destination)
  console.log(`Copied ${file} to ${path.relative(projectRoot, destination)}`)
}
