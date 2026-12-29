export const projectSlugRedirects = [
  {
    from: "unoon-reunion-concert",
    to: "junoon-reunion-concert"
  }
] as const;

export function getPublicProjectSlug(slug: string): string {
  return projectSlugRedirects.find((redirect) => redirect.from === slug)?.to ?? slug;
}

export function getStoredProjectSlug(slug: string): string {
  return projectSlugRedirects.find((redirect) => redirect.to === slug)?.from ?? slug;
}
