import assert from 'node:assert/strict'
import { GUIDELINES_DATA as rows } from '../src/data/guidelines-data.ts'
import { readerEntry, isReplacementNotice, matchesReaderSearch } from '../src/lib/reader-entry.ts'
const old = rows.find(g => g.id === 'nice-osteoporosis-risk-cg146')
assert.ok(old)
const snapshot = JSON.stringify(old)
const view = readerEntry(old)
if (old.versions[0]?.url.endsWith('/cg146')) {
  assert.ok(isReplacementNotice(view))
  assert.equal(view.versions[0].url, 'https://www.nice.org.uk/guidance/ng259')
  assert.equal(view.linkVerificationStatus, 'unchecked')
  for (const q of ['CG146',' NG259 ', 'nice ng 259', 'cg-146']) assert.ok(matchesReaderSearch(view,q))
  assert.ok(!matchesReaderSearch(view, 'NG25'))
}
assert.equal(JSON.stringify(old),snapshot)
assert.equal(readerEntry(view),view)
for (const row of rows) {
  if (row !== old) assert.equal(readerEntry(row),row)
  const ref = row.versions[0]?.url.match(/^https:\/\/www\.nice\.org\.uk\/guidance\/([a-z]+\d+)$/i)
  if (ref) assert.ok(matchesReaderSearch(readerEntry(row),ref[1]),row.id)
}
assert.ok(rows.some(g => matchesReaderSearch(g,'hip fracture')))
console.log('Reader checks passed for', rows.length, 'records')
