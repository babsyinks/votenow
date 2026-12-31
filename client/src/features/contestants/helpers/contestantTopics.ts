/** What people come to read about the contestants. Each has the same pages at its own addresses. */
export type ContestantTopic = "profile" | "manifesto";

interface TopicDetails {
  /** The part of the addresses that tells the topics apart, e.g. "/<shortLink>/contestants". */
  path: string;
  name: string;
  plural: string;
  /** What the link to a contestant's page says. */
  action: string;
}

export const contestantTopics: Record<ContestantTopic, TopicDetails> = {
  profile: {
    path: "contestants",
    name: "Profile",
    plural: "Profiles",
    action: "View Profile",
  },
  manifesto: {
    path: "manifestos",
    name: "Manifesto",
    plural: "Manifestos",
    action: "Read Manifesto",
  },
};

/** The address of an election's contestants, or of one of them. */
export const getContestantsPath = (
  topic: ContestantTopic,
  shortLink: string,
  contestantId?: string,
) => {
  const path = `/${shortLink}/${contestantTopics[topic].path}`;
  return contestantId ? `${path}/${contestantId}` : path;
};
