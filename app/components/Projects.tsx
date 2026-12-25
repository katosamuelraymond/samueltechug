"use client";

import Link from "next/link";
import { useState } from "react";
import type { Project } from "@/data/projects";

const categories = ["All", "Enterprise Systems", "Full-Stack Web", "Mobile App", "CMS & Platforms", "GitHub"];
const pageSize = 9;

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group flex h-full flex-col rounded-2xl border border-zinc-800 bg-zinc-900/65 p-6 transition hover:-translate-y-1 hover:border-orange-400/50">
      <p className="mb-3 text-xs font-semibold text-orange-300">{project.category}</p>
      <h3 className="text-xl font-semibold tracking-tight text-white">
        <Link className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400 group-hover:text-orange-200" href={`/projects/${project.slug}`}>
          {project.title} <span aria-hidden="true" className="ml-1 text-orange-400">↗</span>
        </Link>
      </h3>
      {project.description && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-300">{project.description}</p>}
      <div className="mt-auto pt-5">
        <div className="flex flex-wrap gap-1.5">
          {project.tech.slice(0, 4).map((item) => (
            <span key={item} className="rounded-full border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-300">{item}</span>
          ))}
        </div>
        {project.updatedAt && (
          <p className="mt-3 text-xs text-zinc-400">
            Updated <time dateTime={project.updatedAt}>{new Intl.DateTimeFormat("en-UG", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(project.updatedAt))}</time>
          </p>
        )}
      </div>
    </article>
  );
}

export default function Projects({ curated, synced }: { curated: Project[]; synced: Project[] }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const flagship = curated.find((project) => project.featured) ?? curated[0];
  const all = [...curated, ...synced];
  const search = query.trim().toLowerCase();
  const activeFilters = Boolean(search || category !== "All");
  const matches = all.filter((project) =>
    (category === "All" || project.category === category) &&
    (!search || [project.title, project.subtitle, project.description, ...project.tech]
      .some((value) => value.toLowerCase().includes(search))),
  );
  const defaultList = curated.filter((project) => project.slug !== flagship?.slug);
  const visibleList = activeFilters ? matches : defaultList;

  return (
    <section id="projects" className="scroll-mt-20 border-y border-zinc-800 bg-zinc-950 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="mb-10 max-w-3xl">
          <h2 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">Selected work</h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-300">
            Software I’ve built for schools, finance teams, retailers, and people working with unreliable connectivity.
          </p>
        </header>

        {flagship && !activeFilters && (
          <article className="relative isolate mb-14 grid overflow-hidden rounded-3xl border border-orange-400/30 bg-zinc-900 shadow-2xl md:grid-cols-[1.3fr_1fr]">
            <div className="relative p-7 sm:p-10">
              <p className="mb-4 text-sm font-semibold text-orange-300">{flagship.subtitle}</p>
              <h3 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">{flagship.title}</h3>
              <p className="mt-4 max-w-md text-base leading-relaxed text-zinc-200">{flagship.description}</p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link href={`/projects/${flagship.slug}`} className="rounded-full bg-orange-300 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-orange-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400">
                  View case study <span aria-hidden="true">↗</span>
                </Link>
                {flagship.live && <a href={flagship.live} className="text-sm font-medium text-zinc-200 underline decoration-zinc-500 underline-offset-4 hover:text-white">Live site</a>}
              </div>
            </div>
            <div className="relative flex min-w-0 items-center border-t border-orange-400/15 bg-gradient-to-br from-orange-400/15 via-zinc-900 to-zinc-950 p-7 sm:p-10 md:border-l md:border-t-0">
              <div className="w-full rounded-2xl border border-orange-300/20 bg-zinc-950/80 p-5 shadow-xl">
                <h4 className="text-sm font-semibold text-orange-200">What I built</h4>
                <ul className="mt-3 divide-y divide-zinc-800">
                  {flagship.highlights?.slice(0, 3).map((item) => (
                    <li key={item} className="flex gap-3 py-3 text-sm leading-relaxed text-zinc-200">
                      <span aria-hidden="true" className="text-orange-300">↳</span>{item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        )}

        <div className="mb-7 flex flex-col gap-4 border-b border-zinc-800 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div aria-label="Filter projects" className="flex flex-wrap gap-2">
            {categories.filter((item) => item !== "GitHub" || synced.length > 0).map((item) => (
              <button key={item} type="button" aria-pressed={category === item}
                onClick={() => { setCategory(item); setLimit(pageSize); }}
                className={`rounded-full border px-3 py-2 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 ${category === item ? "border-orange-300 bg-orange-300/15 text-orange-200" : "border-zinc-700 text-zinc-300 hover:border-zinc-500"}`}>
                {item}
              </button>
            ))}
          </div>
          <label className="w-full lg:w-64">
            <span className="sr-only">Search projects or technologies</span>
            <input type="search" value={query} placeholder="Search projects or technologies"
              onChange={(event) => { setQuery(event.target.value); setLimit(pageSize); }}
              className="w-full rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm text-white placeholder:text-zinc-400 focus:border-orange-300 focus:outline-none" />
          </label>
        </div>

        {visibleList.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleList.slice(0, limit).map((project) => <ProjectCard key={project.slug} project={project} />)}
          </div>
        ) : (
          <p role="status" className="rounded-xl border border-zinc-800 p-5 text-sm text-zinc-300">No projects match your search.</p>
        )}
        {visibleList.length > limit && (
          <button type="button" onClick={() => setLimit(limit + pageSize)} className="mt-6 rounded-full border border-zinc-700 px-5 py-2.5 text-sm text-zinc-200 hover:border-orange-300">
            Show more projects
          </button>
        )}

        {!activeFilters && synced.length > 0 && (
          <div className="mt-16">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">From GitHub</h3>
                <p className="mt-2 text-sm text-zinc-300">Public repositories, updated automatically.</p>
              </div>
              <button type="button" onClick={() => { setCategory("GitHub"); setLimit(pageSize); }}
                className="rounded-full border border-zinc-700 px-4 py-2 text-sm text-zinc-200 hover:border-orange-300">Browse all GitHub projects</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {synced.slice(0, 6).map((project) => <ProjectCard key={project.slug} project={project} />)}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
