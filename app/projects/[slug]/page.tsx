import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import Markdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import { getPortfolioProject } from "@/data/github-projects";

const getProject = cache(getPortfolioProject);
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getProject(slug);
  if (!entry) return { title: "Project not found" };
  return {
    title: entry.project.title,
    description: entry.project.description || entry.project.subtitle,
    alternates: { canonical: `/projects/${slug}` },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const entry = await getProject(slug);
  if (!entry) notFound();
  const { project, readme, readmeBase } = entry;

  return (
    <main className="min-h-screen bg-zinc-950 px-5 pb-24 pt-12 text-zinc-100 sm:px-8 sm:pt-16">
      <div className="mx-auto max-w-5xl">
        <Link href="/#projects" className="inline-flex rounded-full border border-zinc-700 px-4 py-2 text-sm text-zinc-200 hover:border-orange-300">
          <span aria-hidden="true" className="mr-2">←</span> All projects
        </Link>
        <header className="mt-8 rounded-3xl border border-orange-300/20 bg-gradient-to-br from-orange-400/15 via-zinc-900 to-zinc-900 p-7 sm:p-12">
          <p className="font-medium text-orange-200">{project.subtitle}</p>
          <h1 className="mt-3 break-words text-4xl font-bold tracking-tight text-white sm:text-6xl">{project.title}</h1>
          {project.description && <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-200 sm:text-lg">{project.description}</p>}
          <div className="mt-7 flex flex-wrap gap-3">
            {project.live && <a href={project.live} className="rounded-full bg-orange-300 px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-orange-200">Open live site ↗</a>}
            {project.github && <a href={project.github} className="rounded-full border border-zinc-600 px-5 py-3 text-sm font-semibold text-white hover:border-orange-300">View GitHub repository ↗</a>}
          </div>
        </header>

        {((project.highlights?.length ?? 0) > 0 || project.tech.length > 0) && (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {Boolean(project.highlights?.length) && (
              <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
                <h2 className="text-xl font-semibold text-white">What I built</h2>
                <ul className="mt-3 space-y-3 text-sm leading-relaxed text-zinc-200">
                  {project.highlights?.map((item) => <li key={item} className="flex gap-3"><span aria-hidden="true" className="text-orange-300">↳</span>{item}</li>)}
                </ul>
              </section>
            )}
            {project.tech.length > 0 && (
              <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
                <h2 className="text-xl font-semibold text-white">{project.category === "GitHub" ? "Languages and topics" : "Technology stack"}</h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {project.tech.map((item) => <li key={item} className="rounded-full border border-zinc-700 bg-zinc-950 px-3 py-1 text-sm text-zinc-200">{item}</li>)}
                </ul>
              </section>
            )}
          </div>
        )}

        {readme && readmeBase && (
          <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-white">Repository README</h2>
            <div className="project-readme mt-5 break-words text-sm leading-relaxed text-zinc-200">
              <Markdown skipHtml remarkPlugins={[remarkGfm]}
                disallowedElements={["img", "input"]}
                urlTransform={(url) => {
                  const safe = defaultUrlTransform(url);
                  if (!safe || safe.startsWith("//")) return "";
                  if (/^[a-z][a-z0-9+.-]*:/i.test(safe)) return /^https?:/i.test(safe) ? safe : "";
                  return new URL(safe, readmeBase).href;
                }}>
                {readme}
              </Markdown>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
