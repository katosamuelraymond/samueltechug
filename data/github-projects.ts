import curatedProjects, { type Project } from "./projects";

const owner = "katosamuelraymond";
const api = "https://api.github.com";
const refreshSeconds = 3600;
const excluded = new Set([owner, "samueltechug"]);

type PublicRepo = {
  name: string;
  owner: { login: string };
  private: boolean;
  visibility: string;
  fork: boolean;
  archived: boolean;
  is_template: boolean;
  description: string | null;
  homepage: string | null;
  language: string | null;
  default_branch: string;
  topics?: string[];
  pushed_at: string | null;
};

export function projectSlug(project: Project) {
  return project.slug ?? project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function isShowcaseRepo(repo: PublicRepo) {
  const name = repo.name.toLowerCase();
  return repo.owner.login.toLowerCase() === owner &&
    repo.visibility === "public" && !repo.private && !repo.fork && !repo.archived &&
    !repo.is_template && !excluded.has(name) && !name.startsWith("skills-") &&
    !repo.topics?.includes("portfolio-hide");
}

function publicWebsite(value: string | null) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    return undefined;
  }
}

async function github(path: string, accept = "application/vnd.github+json") {
  const response = await fetch(api + path, {
    headers: { Accept: accept, "X-GitHub-Api-Version": "2022-11-28" },
    next: { revalidate: refreshSeconds },
    signal: AbortSignal.timeout(5000),
  });
  if (response.status === 404 || response.status === 451) return null;
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
  return response;
}

function toProject(repo: PublicRepo): Project {
  const slug = repo.name.toLowerCase();
  const tags = [...new Set([repo.language, ...(repo.topics ?? [])].filter(
    (tag): tag is string => Boolean(tag && tag !== "portfolio-hide"),
  ))];
  return {
    slug,
    title: repo.name.replace(/[-_]+/g, " "),
    subtitle: repo.language ? `Public GitHub project · ${repo.language}` : "Public GitHub project",
    description: repo.description?.trim() || "",
    category: "GitHub",
    github: `https://github.com/${owner}/${encodeURIComponent(repo.name)}`,
    live: publicWebsite(repo.homepage),
    tech: tags,
    tags,
    updatedAt: repo.pushed_at ?? undefined,
  };
}

const curatedKeys = new Set(curatedProjects.flatMap((project) =>
  [projectSlug(project), project.github?.split("/").at(-1)?.toLowerCase()].filter(Boolean),
));

export async function getPortfolioProjects() {
  const synced: Project[] = [];
  try {
    for (let page = 1; page <= 3; page++) {
      const response = await github(`/users/${owner}/repos?type=owner&sort=created&direction=desc&per_page=100&page=${page}`);
      if (!response) break;
      const repos = (await response.json()) as PublicRepo[];
      synced.push(...repos.filter(isShowcaseRepo).map(toProject).filter(
        (project) => !curatedKeys.has(projectSlug(project)),
      ));
      if (repos.length < 100 || !response.headers.get("Link")?.includes('rel="next"')) break;
    }
  } catch {
    // Curated work remains available during a GitHub outage or rate limit.
  }
  return { curated: curatedProjects.map((project) => ({ ...project, slug: projectSlug(project) })), synced };
}

export async function getPortfolioProject(slug: string) {
  if (!/^[a-z0-9][a-z0-9._-]{0,99}$/.test(slug)) return null;
  const curated = curatedProjects.find((project) => projectSlug(project) === slug);
  if (curated) return { project: curated, readme: null, readmeBase: null };

  const route = `/repos/${owner}/${encodeURIComponent(slug)}`;
  const response = await github(route);
  if (!response) return null;
  const repo = (await response.json()) as PublicRepo;
  if (!isShowcaseRepo(repo) || curatedKeys.has(repo.name.toLowerCase())) return null;

  const readmeResponse = await github(`${route}/readme`, "application/vnd.github.raw+json").catch(() => null);
  const readme = readmeResponse ? (await readmeResponse.text()).slice(0, 24000).trim() : null;
  const project = toProject(repo);
  const readmeBase = project.github + "/blob/" + encodeURIComponent(repo.default_branch) + "/";
  return { project, readme, readmeBase };
}
