import jwt, { SignOptions, Secret } from "jsonwebtoken";

import {
  ACCESS_TOKEN_LIFETIME,
  REFRESH_TOKEN_LIFETIME,
} from "../config/tokenLifetimes";
import type { ValidUser } from "../helpers/types/validAuthUser";

type TokenUser = Pick<ValidUser, "user_id">;

interface GenerateTokenOptions {
  user: TokenUser;
  secret: "ACCESS_TOKEN_SECRET" | "REFRESH_TOKEN_SECRET";
  expiresIn: number;
}

export function generateAccessToken(user: TokenUser): string {
  return generateToken({
    user,
    secret: "ACCESS_TOKEN_SECRET",
    expiresIn: ACCESS_TOKEN_LIFETIME,
  });
}

export function generateRefreshToken(user: TokenUser): string {
  return generateToken({
    user,
    secret: "REFRESH_TOKEN_SECRET",
    expiresIn: REFRESH_TOKEN_LIFETIME,
  });
}

function generateToken({
  user,
  secret,
  expiresIn,
}: GenerateTokenOptions): string {
  const secretKey = process.env[secret];

  const options: SignOptions = { expiresIn };

  return jwt.sign(
    { user: { user_id: user.user_id } },
    secretKey as Secret,
    options,
  );
}
