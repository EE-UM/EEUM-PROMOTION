import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: absoluteUrl("/") }, { url: absoluteUrl("/make") }];
}
