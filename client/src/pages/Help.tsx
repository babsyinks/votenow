import { getPageMeta } from "util/pageMeta";

import HelpFootNote from "features/help/components/HelpFootNote";
import HelpMeans from "features/help/components/HelpMeans";
import HelpMessage from "features/help/components/HelpMessage";
import MultiLayerWrapper from "layout/MultiLayerWrapper";

export const meta = () =>
  getPageMeta({
    title: "Help | VoteNow",
    description:
      "Get help with voting or running an election on VoteNow. Chat with our support team on WhatsApp, or send us an email.",
    path: "/help",
  });

function Help() {
  return (
    <MultiLayerWrapper>
      <HelpMessage />
      <HelpMeans />
      <HelpFootNote />
    </MultiLayerWrapper>
  );
}

export default Help;
