const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

export const esc = (s: string | number): string => String(s).replace(/[&<>"']/g, (c) => ENTITIES[c]!)

const ROMAN: [number, string][] = [
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
]

export function roman(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 39) throw new RangeError(`roman(): ${n} out of range`)
  let out = ''
  for (const [value, glyph] of ROMAN) {
    while (n >= value) {
      out += glyph
      n -= value
    }
  }
  return out
}

/** US-dollar amount with a true minus sign and thousands separators. */
export function usd(n: number, { sign = false, digits = 0 } = {}): string {
  const abs = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })
  if (n < 0) return `−$${abs}`
  return `${sign && n > 0 ? '+' : ''}$${abs}`
}

/** `srcset` for an artifact rendered at several widths by scripts/artifacts.mjs. */
export const srcset = (src: string, widths: number[]) => widths.map((w) => `${src}-${w}.webp ${w}w`).join(', ')

export const titleCaseTeam = (slug: string) =>
  ['uk', 'usa', 'uae'].includes(slug)
    ? slug.toUpperCase()
    : slug
        .split('_')
        .map((w) => w[0]!.toUpperCase() + w.slice(1))
        .join(' ')
