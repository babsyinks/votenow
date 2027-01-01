import type { MetaDescriptor } from "react-router-dom";

import { siteUrl } from "./siteUrl";

export interface PageDetails {
  /** Shown as the link in search results. About 60 characters fit. */
  title: string;
  /** Shown below it. About 160 characters fit. */
  description: string;
  /** Where the page is, such as "/help". */
  path: string;
}

/** What WhatsApp, Facebook, X and others show when someone shares a link. */
const getPreviewTags = (
  title: string,
  description: string,
): MetaDescriptor[] => {
  const tags: MetaDescriptor[] = [
    { property: "og:site_name", content: "VoteNow" },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { name: "twitter:card", content: "summary_large_image" },
  ];
  if (!siteUrl) return tags;
  return [
    ...tags,
    { property: "og:image", content: `${siteUrl}/images/share-preview.png` },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: "VoteNow, secure online voting" },
  ];
};

/** The tags of a public page, for its `meta`. */
export const getPageMeta = ({
  title,
  description,
  path,
}: PageDetails): MetaDescriptor[] => {
  const tags: MetaDescriptor[] = [
    { title },
    { name: "description", content: description },
    ...getPreviewTags(title, description),
  ];
  if (!siteUrl) return tags;
  const url = `${siteUrl}${path}`;
  return [
    ...tags,
    { property: "og:url", content: url },
    { tagName: "link", rel: "canonical", href: url },
  ];
};

/**
 * The tags of all other pages, including addresses that don't exist. Search engines leave these
 * out, but links to elections still get a preview.
 */
export const getPrivatePageMeta = (): MetaDescriptor[] => {
  const title = "Feature-Rich And Secure Voting Application";
  const description = "Secure and reliable online voting with VoteNow.";
  return [
    { title },
    { name: "description", content: description },
    { name: "robots", content: "noindex" },
    ...getPreviewTags(title, description),
  ];
};
