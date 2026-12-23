import type { MetadataRoute } from "next";

const PAGES = ["", "/about", "/work/homedepot", "/work/yonas-media", "/work/akqaqt", "/work/cdlxqt", "/work/atqt", "/system"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: `https://ernestleeson.com${path}` }));
}
