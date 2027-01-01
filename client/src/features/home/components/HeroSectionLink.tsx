import Block from "components/ui/Block";
import buttonStyles from "components/ui/Button.module.css";
import { ArrowRight, LogIn, UserPlus } from "lucide-react";
import { NavLink } from "react-router-dom";

import type { UserAuthStatus } from "../types/userAuthStatus";

export default function HeroSectionLink({
  userIsAuthenticated,
}: UserAuthStatus) {
  return (
    <Block className="mt-3r">
      <Block type="flex-horz-fs" className="gap-1r">
        {userIsAuthenticated ? (
          <NavLink
            to="/dashboard"
            className={`${buttonStyles.btn} hero-sign-up-btn`}
          >
            Go to Dashboard
            <ArrowRight aria-hidden="true" />
          </NavLink>
        ) : (
          <>
            <NavLink
              to="/signup-start"
              className={`${buttonStyles.btn} hero-sign-up-btn`}
            >
              <UserPlus aria-hidden="true" />
              Sign Up
            </NavLink>
            <NavLink
              to="/signin"
              className={`${buttonStyles.btn} hero-sign-in-btn`}
            >
              <LogIn aria-hidden="true" />
              Sign In
            </NavLink>
          </>
        )}
      </Block>
    </Block>
  );
}
