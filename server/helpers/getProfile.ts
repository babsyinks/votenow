import type { UserAttributesWithRoles } from "../models/user";

/** Picks the details of a user that they can see about themselves. */
export const getProfile = ({
  username,
  firstname,
  lastname,
  email,
  role,
  picture,
}: UserAttributesWithRoles) => ({
  username,
  firstname,
  lastname,
  email,
  role,
  picture,
});

export default getProfile;
