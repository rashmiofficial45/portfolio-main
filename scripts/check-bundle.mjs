import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

// Includes lazy chunks. This measures the build output, not a page load.
const root = fileURLToPath(new URL('../.next/static/', import.meta.url))
const maxKiB = 370

function* assets(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* assets(path)
    else if (entry.isFile() && /\.(?:m?js|css)$/.test(entry.name)) yield path
  }
}

const files = [...assets(root)]
if (!files.some(file => /\.m?js$/.test(file))) {
  throw new Error('Missing browser JavaScript. Run the production build first.')
}
let total = 0
const sizes = files.map(file => {
  // Compress each asset independently because separate responses cannot share a compression dictionary.
  const bytes = gzipSync(readFileSync(file), { level: 9 }).length
  total += bytes
  return { file: relative(root, file), bytes }
})
console.log(`${files.length} assets, ${total} bytes gzipped, limit ${maxKiB} KiB`)
if (total > maxKiB * 1024) {
  console.error('Browser asset budget exceeded. Inspect the largest chunks before changing the limit.')
  console.table(sizes.sort((a, b) => b.bytes - a.bytes).slice(0, 5))
  process.exitCode = 1
}
