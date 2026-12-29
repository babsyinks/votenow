import { literal, Op } from "sequelize";

import type { Election } from "../models/election";
import type { KeyVoter } from "../models/keyVoter";
import type { Organization } from "../models/organization";
import generateCustomError from "../utils/generateCustomError";

interface SmsCreditsServiceDependencies {
  OrganizationModel: typeof Organization;
  ElectionModel: typeof Election;
  KeyVoterModel: typeof KeyVoter;
}

/**
 * SMS credits service factory.
 *
 * Each text costs an organization one credit. Admins add credits; managers can only use them.
 */
export const createSmsCreditsService = ({
  OrganizationModel,
  ElectionModel,
  KeyVoterModel,
}: SmsCreditsServiceDependencies) => {
  /**
   * Adds to an organization's credits, or takes from them, in one step. Resolves to false if there
   * are too few to take, so credits never go below zero however many requests come at once.
   */
  const change = async (
    organizationId: string,
    amount: number,
  ): Promise<boolean> => {
    const [updatedCount] = await OrganizationModel.update(
      { sms_credits: literal(`sms_credits + (${Math.trunc(amount)})`) },
      {
        where: {
          organization_id: organizationId,
          sms_credits: { [Op.gte]: -amount },
        },
      },
    );
    return updatedCount > 0;
  };

  return {
    /** Adds credits an organization paid for. A negative amount corrects a mistake. */
    async addCredits(organizationId: string, amount: number): Promise<number> {
      const isChanged = await change(organizationId, amount);
      const organization = await OrganizationModel.findByPk(organizationId);
      if (!organization) {
        return generateCustomError("Organization not found", 404);
      }
      if (!isChanged) {
        generateCustomError(
          `This organization only has ${organization.sms_credits} SMS credits`,
          409,
        );
      }
      return organization.sms_credits;
    },

    /** Pays for one text. Resolves to false if there are no credits left. */
    takeCredit: (organizationId: string) => change(organizationId, -1),

    /** Gives back the credit for a text that was not sent. */
    returnCredit: (organizationId: string) => change(organizationId, 1),

    /** Counts the credits that aren't needed for texts already waiting to be sent. */
    async getAvailableCredits(organizationId: string): Promise<number> {
      const [organization, queuedCount] = await Promise.all([
        OrganizationModel.findByPk(organizationId),
        KeyVoterModel.count({
          where: { sms_status: "queued" },
          include: [
            {
              model: ElectionModel,
              where: { organization_id: organizationId },
              required: true,
            },
          ],
        }),
      ]);
      return Math.max((organization?.sms_credits ?? 0) - queuedCount, 0);
    },
  };
};

export type SmsCreditsService = ReturnType<typeof createSmsCreditsService>;
export default createSmsCreditsService;
