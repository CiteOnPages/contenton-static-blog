import { existsSync, readdirSync, readFileSync } from "node:fs";
import { HtmlBasePlugin } from "@11ty/eleventy";
import { absUrl, ldJson, pathPrefix, termSlug } from "./lib/seo.js";

const site = JSON.parse(readFileSync(new URL("./src/_data/site.json", import.meta.url), "utf8"));

const speakersDir = new URL("./src/_speakers/", import.meta.url);

// _data 폴더에 숫자 이름 파일을 두면 Eleventy 가 배열로 합치므로 화자는 따로 읽는다
function readSpeakers() {
  if (!existsSync(speakersDir)) return {};
  const speakers = {};
  for (const file of readdirSync(speakersDir).filter((f) => f.endsWith(".json")).sort()) {
    speakers[file.replace(/\.json$/, "")] = JSON.parse(readFileSync(new URL(file, speakersDir), "utf8"));
  }
  return speakers;
}

const toDate = (value) => (value instanceof Date ? value : new Date(value));

function termList(posts, pick) {
  const terms = new Map();
  for (const post of posts) {
    for (const name of pick(post.data)) {
      const slug = termSlug(name);
      if (slug === "") continue;
      if (!terms.has(slug)) terms.set(slug, { name, slug, posts: [] });
      terms.get(slug).posts.push(post);
    }
  }
  return [...terms.values()].sort((a, b) => a.name.localeCompare(b.name, site.language));
}

const postTags = (data) => (Array.isArray(data.tags) ? data.tags : []);
const postCategory = (data) => (data.category ? [data.category] : []);

export default function (eleventyConfig) {
  eleventyConfig.setNunjucksEnvironmentOptions({ autoescape: true });
  // 콘텐츠온이 정리한 html 본문은 front matter 로 html 엔진을 따로 쓰고, 마크다운 본문 속 HTML 은 글자로 보인다
  eleventyConfig.amendLibrary("md", (md) => md.set({ html: false }));
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addGlobalData("speakers", readSpeakers);
  eleventyConfig.addWatchTarget("./src/_speakers/");
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/assets");

  eleventyConfig.addFilter("abs", (path) => absUrl(site, path));
  eleventyConfig.addFilter("termSlug", termSlug);
  eleventyConfig.addFilter("ldJson", ldJson);
  eleventyConfig.addFilter("isoDate", (value) => toDate(value).toISOString());
  eleventyConfig.addFilter("rfc822", (value) => toDate(value).toUTCString());
  eleventyConfig.addFilter("displayDate", (value) =>
    new Intl.DateTimeFormat(site.language, { dateStyle: "long", timeZone: site.timezone }).format(toDate(value)),
  );
  eleventyConfig.addFilter("mdText", (value) => String(value ?? "").replace(/[\[\]\n\r]/g, " ").trim());
  eleventyConfig.addFilter("head", (list, n) => list.slice(0, n));
  eleventyConfig.addFilter("bySpeaker", (posts, id) => posts.filter((post) => String(post.data.speaker ?? "") === String(id)));

  const newestFirst = (api) => api.getFilteredByGlob("./src/posts/*.md").sort((a, b) => b.date - a.date);
  eleventyConfig.addCollection("blogPosts", newestFirst);
  eleventyConfig.addCollection("categoryList", (api) => termList(newestFirst(api), postCategory));
  eleventyConfig.addCollection("tagList", (api) => termList(newestFirst(api), postTags));
}

export const config = {
  dir: { input: "src", output: "_site" },
  markdownTemplateEngine: false,
  htmlTemplateEngine: false,
  pathPrefix: pathPrefix(site),
};
