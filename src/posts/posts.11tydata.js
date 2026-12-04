import { articleLd } from "../../lib/seo.js";

export default {
  layout: "layouts/post.njk",
  ogType: "article",
  eleventyComputed: {
    permalink: (data) => `/posts/${data.page.fileSlug}/`,
    jsonld: (data) => articleLd(data),
  },
};
