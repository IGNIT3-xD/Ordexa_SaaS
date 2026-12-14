const FALLBACK_SITE_URL = "https://ordexa-saas.vercel.app"

function normalizeSiteUrl(value: string | undefined) {
  const raw = value?.trim() || FALLBACK_SITE_URL
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`

  try {
    return new URL(withProtocol).toString().replace(/\/+$/, "")
  } catch {
    return FALLBACK_SITE_URL
  }
}

export const SITE_URL = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL)

export function absoluteUrl(path = "/") {
  return new URL(path, `${SITE_URL}/`).toString()
}
