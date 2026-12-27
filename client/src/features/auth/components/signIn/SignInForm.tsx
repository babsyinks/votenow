import ToastMessage from "components/ui/ToastMessage";
import useStatusOfElectionRedirect from "features/auth/hooks/useStatusOfElectionRedirect";
import {
  userAuthenticated,
  userNotAuthenticated,
} from "features/auth/userAuthSlice";
import { setUserInfo, type UserState } from "features/user/userSlice";
import { useAxios } from "hooks/useAxios";
import { useToastMessage } from "hooks/useToastMessage";
import { LogIn } from "lucide-react";
import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import isEmail from "validator/lib/isEmail";

import AuthAlternativeAccessMeans from "../AuthAlternativeAccessMeans";
import AuthButton from "../AuthButton";
import AuthFieldPassword from "../AuthFieldPassword";
import AuthFieldUser from "../AuthFieldUser";

export default function SignInForm() {
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const { triggerRequest, response, error } = useAxios<{ user: UserState }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { toast, triggerFailureToast, toastDetailsSet } = useToastMessage();
  const redirect = useStatusOfElectionRedirect();
  const returnTo = (location.state as { from?: string } | null)?.from;

  useEffect(() => {
    if (redirect.length > 0) {
      navigate(returnTo || redirect, { replace: true });
    }
  }, [redirect, navigate, returnTo]);

  useEffect(() => {
    if (response?.user) {
      dispatch(setUserInfo(response.user));
      dispatch(userAuthenticated(response.user));
    }
  }, [response, navigate, dispatch]);

  useEffect(() => {
    if (error) {
      dispatch(userNotAuthenticated());
      triggerFailureToast(error.message);
    }
  }, [error, triggerFailureToast, dispatch]);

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
    await triggerRequest({
      params: {
        method: "POST",
        url: "/api/v1/auth/signin",
        data,
      },
    });
  };

  return (
    <>
      {toastDetailsSet() && <ToastMessage toast={toast} />}
      <AuthFieldUser
        value={usernameOrEmail}
        onChange={(e) => setUsernameOrEmail(e.target.value)}
        placeholder="Username or Email"
      />
      <AuthFieldPassword
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <AuthButton
        onClick={signIn}
        disabled={!(usernameOrEmail.length > 0 && password.length > 0)}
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
