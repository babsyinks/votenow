import useStatusOfElectionRedirect from "features/auth/hooks/useStatusOfElectionRedirect";
import {
  userAuthenticated,
  userNotAuthenticated,
} from "features/auth/userAuthSlice";
import { setUserInfo, type UserState } from "features/user/userSlice";
import { useAxios } from "hooks/useAxios";
import { usePending } from "hooks/usePending";
import { LogIn } from "lucide-react";
import { useState, useEffect, ChangeEvent } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import isEmail from "validator/lib/isEmail";

import AuthAlternativeAccessMeans from "../AuthAlternativeAccessMeans";
import AuthButton from "../AuthButton";
import AuthFieldPassword from "../AuthFieldPassword";
import AuthFieldUser from "../AuthFieldUser";
import AuthFormError from "../AuthFormError";

export default function SignInForm() {
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const { triggerRequest, response, error, clearError } = useAxios<{
    user: UserState;
  }>();
  const { isPending, track } = usePending();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const returnTo = (location.state as { from?: string } | null)?.from;
  const redirect = useStatusOfElectionRedirect(returnTo);

  useEffect(() => {
    if (redirect.length > 0) {
      navigate(redirect, { replace: true });
    }
  }, [redirect, navigate]);

  useEffect(() => {
    if (response?.user) {
      dispatch(setUserInfo(response.user));
      dispatch(userAuthenticated(response.user));
    }
  }, [response, navigate, dispatch]);

  useEffect(() => {
    if (error) {
      dispatch(userNotAuthenticated());
    }
  }, [error, dispatch]);

  const signIn = async () => {
    type signInPayload = {
      password: string;
      email?: string;
      username?: string;
    };
    const data: signInPayload = { password };
    if (isEmail(usernameOrEmail)) {
      data.email = usernameOrEmail;
    } else {
      data.username = usernameOrEmail;
    }
    clearError();
    await track(
      triggerRequest({
        params: {
          method: "POST",
          url: "/api/v1/auth/signin",
          data,
        },
      }),
    );
  };

  const handleChange =
    (setter: React.Dispatch<React.SetStateAction<string>>) =>
    (e: ChangeEvent<HTMLInputElement>) => {
      clearError();
      setter(e.target.value);
    };

  return (
    <>
      <AuthFieldUser
        value={usernameOrEmail}
        onChange={handleChange(setUsernameOrEmail)}
        placeholder="Username or Email"
      />
      <AuthFieldPassword
        value={password}
        onChange={handleChange(setPassword)}
      />
      <AuthFormError message={error?.message} />
      <AuthButton
        onClick={signIn}
        disabled={!(usernameOrEmail.length > 0 && password.length > 0)}
        // The next page may take a moment to open after signing in
        isLoading={isPending || Boolean(response?.user)}
      >
        <LogIn aria-hidden="true" />
        Sign In
      </AuthButton>
      <AuthAlternativeAccessMeans
        btnLabel="Forgot password?"
        route="/forgot-password"
      />
    </>
  );
}
