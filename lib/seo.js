export const baseUrl = (site) => (site.url.endsWith("/") ? site.url : `${site.url}/`);

export const absUrl = (site, path) => new URL(String(path ?? "").replace(/^\//, ""), baseUrl(site)).href;

export const pathPrefix = (site) => new URL(baseUrl(site)).pathname;

export const termSlug = (name) =>
  String(name)
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

export const speakerPath = (id) => `/speakers/${id}/`;

const nonEmpty = (list) => (Array.isArray(list) && list.length > 0 ? list : undefined);
const orgId = (site) => `${baseUrl(site)}#organization`;
const personId = (site, id) => `${absUrl(site, speakerPath(id))}#person`;

export function organizationLd(site) {
  return {
    "@type": "Organization",
    "@id": orgId(site),
    name: site.organization?.name || site.name,
    url: site.organization?.url || baseUrl(site),
    logo: site.logo ? absUrl(site, site.logo) : undefined,
    sameAs: nonEmpty(site.organization?.sameAs),
  };
}

export function personLd(site, id, speaker) {
  return {
    "@type": "Person",
    "@id": personId(site, id),
    name: speaker.name,
    url: absUrl(site, speakerPath(id)),
    jobTitle: speaker.jobTitle || undefined,
    description: speaker.bio || undefined,
    image: speaker.image ? absUrl(site, speaker.image) : undefined,
    sameAs: nonEmpty(speaker.sameAs),
  };
}

const graph = (nodes) => ({ "@context": "https://schema.org", "@graph": nodes });

export function articleLd(data) {
  const { site, page } = data;
  const url = absUrl(site, page.url);
  const speaker = data.speaker ? data.speakers?.[data.speaker] : undefined;
  const modified = data.updated ? new Date(data.updated) : page.date;
  const article = {
    "@type": "Article",
    "@id": `${url}#article`,
    headline: data.title,
    description: data.description || undefined,
    url,
    mainEntityOfPage: data.canonical || url,
    datePublished: page.date.toISOString(),
    dateModified: modified.toISOString(),
    inLanguage: site.language,
    image: data.image ? absUrl(site, data.image) : undefined,
    articleSection: data.category || undefined,
    keywords: nonEmpty(data.tags),
    author: speaker ? { "@id": personId(site, data.speaker) } : { "@id": orgId(site) },
    publisher: { "@id": orgId(site) },
  };
  return graph(speaker ? [article, personLd(site, data.speaker, speaker), organizationLd(site)] : [article, organizationLd(site)]);
}

export function websiteLd(site) {
  return graph([
    { "@type": "WebSite", "@id": `${baseUrl(site)}#website`, name: site.name, description: site.description, url: baseUrl(site), inLanguage: site.language, publisher: { "@id": orgId(site) } },
    organizationLd(site),
  ]);
}

export function profileLd(site, id, speaker) {
  return graph([
    { "@type": "ProfilePage", url: absUrl(site, speakerPath(id)), mainEntity: { "@id": personId(site, id) } },
    personLd(site, id, speaker),
    organizationLd(site),
  ]);
}

// JSON-LD 를 <script> 안에 넣으므로 글 속 "</script>" 가 태그를 닫지 못하게 < 를 바꾼다
export const ldJson = (value) => JSON.stringify(value).replace(/</g, "\\u003c");
