import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Note, PageHero, Section } from "@/components/site/Bits";
import { getPost } from "@/lib/public.functions";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/learn/$slug")({
  loader: async ({ params }) => {
    const post = await getPost({ data: { slug: params.slug } });
    if (!post) throw notFound();
    return post;
  },
  head: ({ params, loaderData }) => ({
    meta: loaderData ? seo(loaderData.seo_title ?? loaderData.title, loaderData.seo_description ?? loaderData.excerpt, "article") : [{ title: "Article | Finzen" }, { name: "robots", content: "noindex" }],
    links: [{ rel: "canonical", href: `/learn/${params.slug}` }],
  }),
  notFoundComponent: () => <Section title="Article not found"><Link to="/learn" className="underline">Back to Learn</Link></Section>,
  component: Article,
});

function Article() {
  const post = Route.useLoaderData();
  return (
    <>
      <PageHero eyebrow={post.category} title={post.title} intro={`By ${post.author} · ${post.published_at} · ${post.reading_minutes} min read`} />
      <Section>
        <article className="max-w-3xl space-y-4">
          {post.body.split(/\n\n+/).map((block, i) => {
            const [first, ...rest] = block.split("\n");
            return first?.startsWith("## ") ? (
              <div key={i}><h2 className="mt-4 text-xl font-semibold">{first.slice(3)}</h2>{rest.length > 0 && <p className="mt-3 leading-relaxed text-muted-foreground">{rest.join(" ")}</p>}</div>
            ) : (
              <p key={i} className="leading-relaxed text-muted-foreground">{block}</p>
            );
          })}
          <Note>Educational content, not investment advice. Mutual Fund investments are subject to market risks, read all scheme related documents carefully.</Note>
        </article>
      </Section>
    </>
  );
}
