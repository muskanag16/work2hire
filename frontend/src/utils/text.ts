export function initials(name: string | null): string {
  if (!name) return 'P'
  const words = name.trim().split(/\s+/)
  const letters = words.length > 1 ? words[0][0] + words[words.length - 1][0] : words[0].slice(0, 2)
  return letters.toUpperCase()
}

/** "https://www.github.com/jane/" -> "github.com/jane" */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')
}

/** Only allow http(s) links in hrefs, so a parsed "javascript:" string can never be clicked. */
export function safeUrl(url: string | null): string | null {
  if (!url) return null
  return /^https?:\/\//i.test(url) ? url : null
}
