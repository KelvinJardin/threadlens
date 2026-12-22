// Validate the public package and stage the files needed by the Even Hub maintainer.
// This script never logs in, uploads or changes a channel.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { PNG } from 'pngjs'

const read = path => readFileSync(path, 'utf8')
const manifest = JSON.parse(read('app.json'))
const listing = read('store/listing.md')
const output = 'build/release'
const files = new Map()
const add = (name, data) => files.set(name, Buffer.from(data))
function field(label, value, limit) {
  assert(value && [...value].length <= limit, `${label} must contain 1–${limit} characters`)
  return value
}

assert.deepEqual(JSON.parse(read('build/app.json')), manifest, 'Use the public manifest')
assert.equal(manifest.package_id, 'io.github.astorrer.threadlens')
assert.equal(manifest.version, JSON.parse(read('package.json')).version)
const lock = JSON.parse(read('package-lock.json'))
assert.equal(manifest.version, lock.version)
assert.equal(manifest.version, lock.packages[''].version)
assert.equal(manifest.name, 'Thread Lens')
assert(listing.includes(`## Release notes (${manifest.version})`), 'Update the release notes for this version')
const tagline = field('Tagline', listing.match(/^\*\*Tagline:\*\* (.+)$/m)?.[1]?.trim(), 50)
const about = field('Description', listing.match(/^## About[^\n]*\n([\s\S]*?)\n## Privacy/m)?.[1]?.trim(), 2000)
const notes = field('Release notes', listing.match(/^## Release notes[^\n]*\n([\s\S]*?)\n## Reviewer notes/m)?.[1]?.trim(), 500)
add('tagline.txt', tagline)
add('description.txt', about)
add('changelog.txt', notes)
add('app.json', read('app.json'))
add('listing.md', listing)
add('LICENSE.txt', read('dist/LICENSE.txt'))
const pkg = readFileSync('thread-lens.ehpk')
assert.equal(pkg.toString('ascii', 0, 4), 'EHPK')
add('thread-lens.ehpk', pkg)

// Use a fixed 12×12 grid of 2×2 pixels, a subset of the CLI's raster block rules.
const icon = readFileSync('store/icon.png')
assert(icon.length <= 1024 * 1024)
const { width, height, data } = PNG.sync.read(icon)
assert.deepEqual([width, height], [24, 24])
let lit = 0
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4
    const block = ((y & ~1) * width + (x & ~1)) * 4
    assert.equal(data[i + 3], data[block + 3], `Incomplete icon block at ${x},${y}`)
    if (data[i + 3]) {
      assert.equal(data.readUInt32BE(i), 0xf4f4f4ff, `Invalid icon color at ${x},${y}`)
      lit++
    }
  }
}
assert(lit > 0, 'Empty icon')
add('icon.png', icon)
const shots = [...listing.matchAll(/^\d+\. `([\w-]+\.png)`/gm)]
assert(shots.length > 0, 'Missing screenshot list')
for (const [, name] of shots) {
  const bytes = readFileSync('store/screenshots/' + name)
  const image = PNG.sync.read(bytes)
  assert.deepEqual([image.width, image.height], [576, 288], name)
  assert(image.data.some((v, i) => i % 4 === 3 && v === 0), `${name} needs a transparent background`)
  add('screenshots/' + name, bytes)
}
const cover = PNG.sync.read(readFileSync('store/cover.png'))
assert.deepEqual([cover.width, cover.height], [576, 288], 'cover.png')
for (let i = 0; i < cover.data.length; i += 4) {
  assert(cover.data[i] === cover.data[i + 1] && cover.data[i] === cover.data[i + 2], 'The cover must be greyscale')
}
add('cover.png', readFileSync('store/cover.png'))
mkdirSync(output + '/screenshots', { recursive: true })
const sums = []
for (const [name, bytes] of files) {
  writeFileSync(output + '/' + name, bytes)
  sums.push(createHash('sha256').update(bytes).digest('hex') + '  ' + name)
}
writeFileSync(output + '/SHA256SUMS', sums.join('\n') + '\n')
console.log(`Even Hub candidate ${manifest.version} with ${shots.length} screenshots staged in ${output}`)
