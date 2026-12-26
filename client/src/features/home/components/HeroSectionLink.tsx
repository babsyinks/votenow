import Block from "components/ui/Block";
import Button from "components/ui/Button";
import { Link } from "react-router-dom";

import type { UserAuthStatus } from "../types/userAuthStatus";

export default function HeroSectionLink({
  userIsAuthenticated,
}: UserAuthStatus) {
  return (
    <Block className="mt-3r">
      <Block type="flex-horz-fs" className="gap-1r">
        {userIsAuthenticated ? (
          <Link to="/dashboard">
            <Button className="hero-sign-up-btn">{"Go to Dashboard"}</Button>
          </Link>
        ) : (
          <>
            <Link to="/signup-start">
              <Button className="hero-sign-up-btn">{"Sign Up"}</Button>
            </Link>
            <Link to="/signin">
              <Button className="hero-sign-in-btn">{"Sign In"}</Button>
            </Link>
          </>
        )}
      </Block>
    </Block>
  );
}
