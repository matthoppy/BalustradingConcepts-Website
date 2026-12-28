/** Every guide and post with its address: what the prerender, sitemap and tests loop over. */
import { POSTS, postPath } from "./blog";
import { CODE_GUIDES, codeGuidePath } from "./buildingCode";

export const ARTICLES = [
  ...CODE_GUIDES.map((article) => ({ path: codeGuidePath(article.slug), article })),
  ...POSTS.map((article) => ({ path: postPath(article.slug), article })),
];

export const articlePaths = () => ARTICLES.map((a) => a.path);
