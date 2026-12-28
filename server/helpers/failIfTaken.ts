import { UniqueConstraintError } from "sequelize";

import generateCustomError from "../utils/generateCustomError";

/**
 * Makes a handler for failed saves. It gives the message when the cause is that another row already
 * has this value in the column, and passes on any other error.
 */
export const failIfTaken =
  (column: string, message: string) =>
  (error: unknown): never => {
    if (
      error instanceof UniqueConstraintError &&
      error.errors.some(({ path }) => path === column)
    ) {
      generateCustomError(message, 409);
    }
    throw error;
  };
