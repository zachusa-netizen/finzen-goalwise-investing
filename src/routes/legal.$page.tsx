import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageHero, Prose, Section } from "@/components/site/Bits";
import { LEGAL } from "@/lib/legal";
import { seo } from "@/lib/seo";
import { useSite } from "@/lib/use-site";

export const Route = createFileRoute("/legal/$page")({
  loader: ({ params }) => {
    const doc = LEGAL[params.page];
    if (!doc) throw notFound();
    return { title: doc.title, description: doc.description };
  },
  head: ({ params, loaderData }) => ({
    meta: loaderData ? seo(loaderData.title, loaderData.description) : [{ title: "Finzen" }, { name: "robots", content: "noindex" }],
    links: [{ rel: "canonical", href: `/legal/${params.page}` }],
  }),
  notFoundComponent: () => <Section title="Page not found"><Link to="/" className="underline">Go home</Link></Section>,
  component: Page,
});

function Page() {
  const { page } = Route.useParams();
  const site = useSite();
  const doc = LEGAL[page];
  if (!doc) return null;
  return (
    <>
      <PageHero eyebrow="Legal" title={doc.title} intro={doc.description} />
      <Section><Prose sections={doc.sections(site)} /></Section>
    </>
  );
}
