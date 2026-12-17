import type { ParseResult, Profile } from '../types/profile'

// Empty in development: Vite proxies /api to the backend (see vite.config.ts).
const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')
const TIMEOUT_MS = 60_000

export class ApiError extends Error {
  code: string

  constructor(code: string, message: string) {
    super(message)
    this.code = code
  }
}

/** Upload a PDF and get back the parsed profile. Throws ApiError with a user-friendly message. */
export async function parseResume(file: File, signal?: AbortSignal): Promise<ParseResult> {
  const form = new FormData()
  form.append('file', file)

  const timeout = AbortSignal.timeout(TIMEOUT_MS)
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout

  let response: Response
  try {
    response = await fetch(`${API_BASE}/api/resume/parse`, { method: 'POST', body: form, signal: combined })
  } catch {
    if (timeout.aborted) {
      throw new ApiError('TIMEOUT', 'The server took too long to respond. Please try again.')
    }
    if (signal?.aborted) {
      throw new ApiError('CANCELLED', 'Upload cancelled.')
    }
    throw new ApiError(
      'NETWORK_ERROR',
      "Couldn't reach the server. Check your connection and make sure the backend is running.",
    )
  }

  let body: unknown
  try {
    body = await response.json()
  } catch {
    // Not JSON at all. Usually the dev proxy telling us the backend is down.
    throw new ApiError(
      'BAD_RESPONSE',
      response.status >= 500
        ? "The server isn't responding. Make sure the backend is running and try again."
        : 'The server sent back something unexpected. Please try again.',
    )
  }

  if (!response.ok) {
    const error = (body as { error?: { code?: string; message?: string } })?.error
    throw new ApiError(
      error?.code ?? 'HTTP_' + response.status,
      error?.message ?? `Something went wrong (error ${response.status}). Please try again.`,
    )
  }

  const data = body as { success?: boolean; profile?: Partial<Profile>; meta?: ParseResult['meta'] }
  if (!data?.success || typeof data.profile !== 'object' || data.profile === null) {
    throw new ApiError('BAD_RESPONSE', 'The server sent back something unexpected. Please try again.')
  }

  return {
    profile: withDefaults(data.profile),
    meta: data.meta ?? { pages: 0, sections_found: [] },
  }
}

/** Fill in any missing fields so the UI never has to deal with `undefined`. */
function withDefaults(p: Partial<Profile>): Profile {
  return {
    name: p.name ?? null,
    headline: p.headline ?? null,
    summary: p.summary ?? null,
    email: p.email ?? null,
    phone: p.phone ?? null,
    location: p.location ?? null,
    links: p.links ?? [],
    education: p.education ?? [],
    experience: p.experience ?? [],
    skills: p.skills ?? [],
    projects: p.projects ?? [],
    certifications: p.certifications ?? [],
    achievements: p.achievements ?? [],
  }
}
