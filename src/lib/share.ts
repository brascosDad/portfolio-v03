import type { Metadata } from "next";

// What a page shows when its link is shared: its own name and address, over the site's picture.
// Without this a case study's link shows up as the home page.
export function share(title: string, path: string): Metadata["openGraph"] {
  return {
    title,
    description: "I’m a designer who builds with AI. Mechanical engineer turned product designer, ten years in.",
    url: path,
    siteName: "Ernest Son",
    type: "website",
    images: [{ url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "An engine bay under a lifted hood: motors, a control panel, three drinks and an owner's manual" }],
  };
}
