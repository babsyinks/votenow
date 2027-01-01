import { Op } from "sequelize";

import type { KeyVotersService } from "./keyVotersService";
import type { SmsCreditsService } from "./smsCreditsService";
import { APP_SENT_CHANNELS, type AppSentChannel } from "../config/keyChannels";
import { isSmsAvailable } from "../config/smsProvider";
import { isInGroup, type KeyGroup } from "../helpers/keyStatus";
import { getReachableBy } from "../helpers/keyVoterSummary";
import { formatKey } from "../helpers/voterCodes";
import {
  buildPersonalLink,
  buildShareText,
  type VoterMessageDetails,
} from "../helpers/voterMessage";
import type { Election } from "../models/election";
import type { KeyMessageStatus, KeyVoter } from "../models/keyVoter";
import generateCustomError from "../utils/generateCustomError";

/** Who to give a key to: everyone in a group, or one voter. */
export type Recipients = { group: KeyGroup } | { keyVoterId: string };

export interface SendingOptions {
  channels: AppSentChannel[];
  /** Whether voters who are sent an email don't need a text too. */
  onlyTextWithoutEmail: boolean;
}

/** A voter's codes together with what a manager needs to pass them on. */
export interface HandedOverKey {
  name: string | null;
  phone: string | null;
  email: string | null;
  voterId: string;
  key: string;
  link: string;
  message: string;
}

interface KeyDeliveryServiceDependencies {
  KeyVoterModel: typeof KeyVoter;
  keyVotersService: KeyVotersService;
  smsCreditsService: SmsCreditsService;
}

/** Picks how to reach a voter out of the ways a manager chose. */
const pickChannels = (
  voter: KeyVoter,
  { channels, onlyTextWithoutEmail }: SendingOptions,
): AppSentChannel[] => {
  const usable = getReachableBy(voter).filter((way) => channels.includes(way));
  return onlyTextWithoutEmail && usable.includes("email") ? ["email"] : usable;
};

/**
 * Key delivery service factory.
 *
 * Decides who is given a Voter ID and Key, and how. Emails and texts are left to the sending
 * service, so managers don't get to see those codes.
 */
export const createKeyDeliveryService = ({
  KeyVoterModel,
  keyVotersService,
  smsCreditsService,
}: KeyDeliveryServiceDependencies) => {
  /** Finds the voters to give a key to. Those already waiting for one are left out. */
  const findRecipients = async (
    electionId: string,
    recipients: Recipients,
  ): Promise<KeyVoter[]> => {
    const voters =
      "keyVoterId" in recipients
        ? [await keyVotersService.findVoter(electionId, recipients.keyVoterId)]
        : (
            await KeyVoterModel.findAll({
              where: { election_id: electionId },
              order: [["name", "ASC"]],
            })
          ).filter((voter) => isInGroup(voter, recipients.group));
    return voters.filter(
      ({ email_status, sms_status }) =>
        email_status !== "queued" && sms_status !== "queued",
    );
  };

  /**
   * Notes how voters will get their next key. Any earlier messages have a key that stops working,
   * so what became of them no longer matters.
   */
  const setMessages = async (
    voters: KeyVoter[],
    channels: readonly AppSentChannel[],
  ): Promise<void> => {
    if (voters.length === 0) return;
    const getStatus = (channel: AppSentChannel): KeyMessageStatus | null =>
      channels.includes(channel) ? "queued" : null;
    await KeyVoterModel.update(
      {
        email_status: getStatus("email"),
        email_message_id: null,
        sms_status: getStatus("sms"),
        sms_message_id: null,
      },
      {
        where: {
          key_voter_id: { [Op.in]: voters.map((voter) => voter.key_voter_id) },
        },
      },
    );
  };

  const failIfTextsCantBeSent = async (
    organizationId: string,
    textCount: number,
  ): Promise<void> => {
    if (!isSmsAvailable()) {
      generateCustomError("Sending texts is not set up yet", 503);
    }
    const credits = await smsCreditsService.getAvailableCredits(organizationId);
    if (credits < textCount) {
      generateCustomError(
        `This needs ${textCount} SMS credits, but only ${credits} are left`,
        409,
      );
    }
  };

  return {
    /**
     * Puts voters in the queue to be sent a new key. Those who can be reached in more than one of
     * the chosen ways get the same key in each. Voters who can't be reached are counted.
     */
    async queueKeys(
      election: Election,
      recipients: Recipients,
      options: SendingOptions,
    ): Promise<{ queued: KeyVoter[]; unreachableCount: number }> {
      const voters = await findRecipients(election.election_id, recipients);
      const reached = {
        email: [] as KeyVoter[],
        sms: [] as KeyVoter[],
        both: [] as KeyVoter[],
      };
      voters.forEach((voter) => {
        const [first, second] = pickChannels(voter, options);
        if (first) reached[second ? "both" : first].push(voter);
      });

      const textCount = reached.sms.length + reached.both.length;
      if (textCount > 0) {
        await failIfTextsCantBeSent(election.organization_id, textCount);
      }
      await setMessages(reached.email, ["email"]);
      await setMessages(reached.sms, ["sms"]);
      await setMessages(reached.both, APP_SENT_CHANNELS);

      const queued = Object.values(reached).flat();
      return { queued, unreachableCount: voters.length - queued.length };
    },

    /** Makes voters new keys and returns them, for a manager to pass on. */
    async handOverKeys(
      election: Election,
      recipients: Recipients,
    ): Promise<HandedOverKey[]> {
      const voters = await findRecipients(election.election_id, recipients);
      await setMessages(voters, []);
      const keys = await Promise.all(
        voters.map((voter) => keyVotersService.issueKey(voter)),
      );
      return voters.map(({ name, phone, email, voter_code }, index) => {
        const details: VoterMessageDetails = {
          electionName: election.name,
          shortLink: election.short_link ?? "",
          voterCode: voter_code,
          key: keys[index],
        };
        return {
          name,
          phone,
          email,
          voterId: voter_code,
          key: formatKey(details.key),
          link: buildPersonalLink(details),
          message: buildShareText(details),
        };
      });
    },
  };
};

export type KeyDeliveryService = ReturnType<typeof createKeyDeliveryService>;
export default createKeyDeliveryService;
