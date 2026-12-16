import type { Guideline } from '../data/guidelines-data'

// Presentation only. Never send the replacement metadata to an editor or database.
export function readerEntry(g: Guideline): Guideline {
  if (!/^https:\/\/(?:www\.)?nice\.org\.uk\/guidance\/cg146(?:[/?#]|$)/i.test(g.versions[0]?.url ?? '')) return g
  return {
    ...g,
    topic: 'Osteoporosis risk assessment · CG146 superseded by NG259',
    subGroup: 'CG146 superseded',
    summary: 'NICE replaced CG146 with NG259. Open NICE for the replacement guidance.',
    notes: 'The catalogue record for CG146 is awaiting editorial correction.',
    guidanceStatus: 'superseded',
    inclusionReason: 'Historical reference to CG146. NICE identifies NG259 as its replacement.',
    linkVerificationStatus: 'unchecked',
    linkLastVerified: undefined,
    linkVerificationNotes: undefined,
    editorialReviewDate: undefined,
    versions: [{ label: 'NICE NG259 · replacement guidance', url: 'https://www.nice.org.uk/guidance/ng259' }],
  }
}

export function isReplacementNotice(g: Guideline): boolean {
  return g.topic === 'Osteoporosis risk assessment · CG146 superseded by NG259' && g.guidanceStatus === 'superseded'
}

export function matchesReaderSearch(g: Guideline, input: string): boolean {
  const q = input.trim().toLowerCase()
  const code = q.match(/^(?:nice\s*)?([a-z]{2,4})[\s-]*(\d+)$/)
  if (!code) return !q || [g.topic, g.summary, g.source].some(value => value.toLowerCase().includes(q))
  const ref = code[1] + code[2]
  return [g.topic, g.summary, g.source].some(value => new RegExp('\\b' + ref + '\\b', 'i').test(value)) ||
    (ref === 'cg146' && isReplacementNotice(g)) ||
    g.versions.some(v => /^https:\/\/(?:www\.)?nice\.org\.uk\/guidance\//i.test(v.url) &&
      v.url.split('/')[4]?.split(/[?#]/)[0]?.toLowerCase() === ref)
}
