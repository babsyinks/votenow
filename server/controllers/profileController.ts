import { Request, Response, NextFunction } from "express";

import type { AuthenticatedRequest } from "./electionController";
import { getProfile } from "../helpers/getProfile";
import { requireText } from "../helpers/requestData";
import { saveProfilePicture } from "../helpers/saveProfilePicture";
import { userService } from "../services";
import generateCustomError from "../utils/generateCustomError";

const MAX_NAME_LENGTH = 100;

const requireName = (value: unknown, label: string): string => {
  const name = requireText(value, `A ${label} is required`);
  return name.length <= MAX_NAME_LENGTH
    ? name
    : generateCustomError(
        `A ${label} can have up to ${MAX_NAME_LENGTH} characters`,
        400,
      );
};

/**
 * Changes the signed-in user's name, and their picture when a new one is sent. Returns their
 * updated details.
 */
export const updateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { user_id } = (req as AuthenticatedRequest).user;
    const { body = {}, file } = req;
    const firstname = requireName(body.firstname, "first name");
    const lastname = requireName(body.lastname, "last name");
    const picture = file && (await saveProfilePicture(user_id, file.buffer));

    const user = await userService.updateProfile(user_id, {
      firstname,
      lastname,
      picture,
    });
    res.status(200).json({ user: getProfile(user) });
  } catch (error) {
    next(error);
  }
};

export default { updateProfile };
