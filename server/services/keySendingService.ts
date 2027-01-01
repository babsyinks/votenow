import { Op } from "sequelize";

import type { KeyVotersService } from "./keyVotersService";
import type { SmsCreditsService } from "./smsCreditsService";
import type { AppSentChannel } from "../config/keyChannels";
import { sendSms, SMS_INTERVAL } from "../config/smsProvider";
import { createQueueRunner } from "../helpers/createQueueRunner";
import sendEmail from "../helpers/sendEmail";
import {
  buildSmsText,
  buildVoterEmail,
  type VoterMessageDetails,
} from "../helpers/voterMessage";
import type { Election } from "../models/election";
import type { KeyVoter } from "../models/keyVoter";

interface KeySendingServiceDependencies {
  KeyVoterModel: typeof KeyVoter;
  ElectionModel: typeof Election;
  keyVotersService: KeyVotersService;
  smsCreditsService: SmsCreditsService;
}

const pause = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

/** Delivery reports don't always have the brackets that ids of emails come with. */
const withoutBrackets = (messageId: string) => messageId.replace(/[<>]/g, "");

/**
 * Key sending service factory.
 *
 * Works through the voters who are waiting for a Voter ID and Key. Each key is made just before it
 * is sent and is never saved, so only the voter gets to know it.
 */
export const createKeySendingService = ({
  KeyVoterModel,
  ElectionModel,
  keyVotersService,
  smsCreditsService,
}: KeySendingServiceDependencies) => {
  const emailKey = async (
    voter: KeyVoter,
    details: VoterMessageDetails,
  ): Promise<void> => {
    const messageId = await sendEmail({
      toEmail: voter.email as string,
      ...buildVoterEmail({ ...details, voterName: voter.name }),
    });
    await voter.update(
      messageId === null
        ? { email_status: "failed" }
        : {
            email_status: "sent",
            email_message_id: withoutBrackets(messageId),
          },
    );
  };

  const textKey = async (
    voter: KeyVoter,
    details: VoterMessageDetails,
    organizationId: string,
  ): Promise<void> => {
    if (!(await smsCreditsService.takeCredit(organizationId))) {
      await voter.update({ sms_status: "failed" });
      return;
    }
    const { messageId, isCharged } = await sendSms(
      voter.phone as string,
      buildSmsText(details),
    );
    if (!isCharged) await smsCreditsService.returnCredit(organizationId);
    await voter.update(
      messageId === null
        ? { sms_status: "failed" }
        : { sms_status: "sent", sms_message_id: messageId },
    );
    await pause(SMS_INTERVAL);
  };

  /**
   * Makes the next waiting voter a key and sends it. Voters stay in the queue until their messages
   * are sent, so after a restart those who were interrupted get a new key.
   */
  const sendNextKey = async (): Promise<boolean> => {
    const voter = await KeyVoterModel.findOne({
      where: {
        [Op.or]: [{ email_status: "queued" }, { sms_status: "queued" }],
      },
      include: [
        {
          model: ElectionModel,
          where: { sign_in_method: "voter_key" },
          required: true,
        },
      ],
      order: [
        ["updatedAt", "ASC"],
        ["voter_code", "ASC"],
      ],
    });
    if (!voter) return false;

    const { name, short_link, organization_id } = voter.get(
      "Election",
    ) as Election;
    const details: VoterMessageDetails = {
      electionName: name,
      shortLink: short_link ?? "",
      voterCode: voter.voter_code,
      key: await keyVotersService.issueKey(voter),
    };
    if (voter.email_status === "queued") await emailKey(voter, details);
    if (voter.sms_status === "queued") {
      await textKey(voter, details, organization_id);
    }
    return true;
  };

  return {
    /** Sends keys to the voters in the queue. Resolves once nobody is waiting. */
    processQueue: createQueueRunner(sendNextKey),

    /**
     * Saves whether a message arrived. Reports can come more than once or in the wrong order, so
     * one that says it failed doesn't count after one that says it was delivered.
     */
    async saveReport(
      channel: AppSentChannel,
      messageId: string,
      isDelivered: boolean,
    ): Promise<void> {
      const id = withoutBrackets(messageId);
      if (!id) return;
      await KeyVoterModel.update(
        { [`${channel}_status`]: isDelivered ? "delivered" : "failed" },
        {
          where: {
            [`${channel}_message_id`]: id,
            [`${channel}_status`]: { [Op.ne]: "delivered" },
          },
        },
      );
    },
  };
};

export type KeySendingService = ReturnType<typeof createKeySendingService>;
export default createKeySendingService;
