import type { KeyVoterEvent } from "../models/keyVoterEvent";
import type { User } from "../models/user";

/** One line of an election's history, e.g. "Ada Obi" "removed Ben Eze" and when. */
export interface HistoryEntry {
  id: string;
  who: string;
  description: string;
  date: Date;
}

const MAX_LISTED_EVENTS = 200;

/**
 * Key voter events service factory.
 *
 * Keeps a history of what managers and admins did to an election's voters and keys.
 */
export const createKeyVoterEventsService = ({
  KeyVoterEventModel,
  UserModel,
}: {
  KeyVoterEventModel: typeof KeyVoterEvent;
  UserModel: typeof User;
}) => ({
  /** Saves what a user did. The description is read after their name. */
  async record(
    electionId: string,
    userId: string,
    description: string,
  ): Promise<void> {
    await KeyVoterEventModel.create({
      election_id: electionId,
      user_id: userId,
      description,
    });
  },

  /** Lists the latest entries first. */
  async getHistory(electionId: string): Promise<HistoryEntry[]> {
    const events = await KeyVoterEventModel.findAll({
      where: { election_id: electionId },
      include: [{ model: UserModel, attributes: ["firstname", "lastname"] }],
      order: [["createdAt", "DESC"]],
      limit: MAX_LISTED_EVENTS,
    });
    return events.map((event) => {
      const user = event.get("User") as User | null;
      return {
        id: event.event_id,
        who: user ? `${user.firstname} ${user.lastname}` : "A deleted account",
        description: event.description,
        date: event.createdAt,
      };
    });
  },
});

export type KeyVoterEventsService = ReturnType<
  typeof createKeyVoterEventsService
>;
export default createKeyVoterEventsService;
