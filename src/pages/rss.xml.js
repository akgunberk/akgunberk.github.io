import rss from "@astrojs/rss";
import { site } from "../config";
import { excerpt, getPosts, postPath } from "../lib/content";

export async function GET(context) {
  const posts = (await getPosts()).filter((post) => !post.data.draft);

  return rss({
    title: site.title,
    description: site.description,
    site: context.site ?? site.url,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description || excerpt(post),
      link: postPath(post),
      categories: post.data.tags,
    })),
    customData: `<language>${site.lang}</language>`,
  });
}
