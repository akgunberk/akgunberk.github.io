import { getCollection, type CollectionEntry } from "astro:content";
import { site } from "../config";

export type Post = CollectionEntry<"blog">;
export type Project = CollectionEntry<"projects">;

/** Published posts, newest first. Drafts stay visible in dev, never in a build. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection("blog", ({ data }) =>
    import.meta.env.PROD ? !data.draft : true,
  );
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getProjects(): Promise<Project[]> {
  const projects = await getCollection("projects");
  return projects.sort(
    (a, b) => a.data.order - b.data.order || b.data.year.localeCompare(a.data.year),
  );
}

export function postPath(post: Post): string {
  return `/posts/${post.id}/`;
}

export function projectPath(project: Project): string {
  return `/projects/${project.id}/`;
}

export function tagSlug(tag: string): string {
  return tag
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function tagPath(tag: string): string {
  return `/tags/${tagSlug(tag)}/`;
}

export function formatDate(
  date: Date,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  },
): string {
  return new Intl.DateTimeFormat("en-GB", {
    ...options,
    timeZone: site.timezone,
  }).format(date);
}

export function shortDate(date: Date): string {
  return formatDate(date, { day: "2-digit", month: "2-digit" });
}

export function machineDate(date: Date): string {
  return date.toISOString();
}

/** Roughly 200 words per minute, ignoring code blocks and markup. */
export function readingTime(body = ""): number {
  const text = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function excerpt(post: Post, length = 180): string {
  if (post.data.description) return post.data.description;
  const text = (post.body ?? "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
}

export function tagCounts(posts: Post[]) {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count, slug: tagSlug(tag) }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function relatedPosts(post: Post, posts: Post[], limit = 3): Post[] {
  const tags = new Set(post.data.tags);
  return posts
    .filter((candidate) => candidate.id !== post.id)
    .map((candidate) => ({
      post: candidate,
      score: candidate.data.tags.filter((tag) => tags.has(tag)).length,
    }))
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || b.post.data.date.valueOf() - a.post.data.date.valueOf(),
    )
    .slice(0, limit)
    .map((entry) => entry.post);
}

export function neighbours(post: Post, posts: Post[]) {
  const index = posts.findIndex((candidate) => candidate.id === post.id);
  return {
    newer: index > 0 ? posts[index - 1] : undefined,
    older: index >= 0 && index < posts.length - 1 ? posts[index + 1] : undefined,
  };
}

export function groupByYear(posts: Post[]) {
  const groups = new Map<number, Post[]>();
  const yearFormatter = new Intl.DateTimeFormat("en", {
    year: "numeric",
    timeZone: site.timezone,
  });
  for (const post of posts) {
    const year = Number(yearFormatter.format(post.data.date));
    groups.set(year, [...(groups.get(year) ?? []), post]);
  }
  return [...groups.entries()].sort((a, b) => b[0] - a[0]);
}
