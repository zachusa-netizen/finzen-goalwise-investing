export function seo(title: string, description: string, type = "website") {
  const full = `${title} | Finzen`;
  return [
    { title: full },
    { name: "description", content: description },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:type", content: type },
    { name: "twitter:card", content: "summary" },
  ];
}
