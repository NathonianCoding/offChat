export function getApplicationUrl(): URL | null {
  const value = process.env.APP_URL

  if (!value) {
    return null
  }

  try {
    const url = new URL(value)

    if (
      (url.protocol !== 'http:' && url.protocol !== 'https:') ||
      url.username ||
      url.password ||
      url.pathname !== '/' ||
      url.search ||
      url.hash
    ) {
      return null
    }

    return url
  } catch {
    return null
  }
}
