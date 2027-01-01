import Paragraph from "components/ui/Paragraph";
import useStatusOfElectionRedirect from "features/auth/hooks/useStatusOfElectionRedirect";
import {
  userAuthenticated,
  userNotAuthenticated,
} from "features/auth/userAuthSlice";
import { setUserInfo, type UserState } from "features/user/userSlice";
import { useAxios } from "hooks/useAxios";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

export default function OAuthSuccess() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { response, triggerRequest, error } = useAxios<{
    user: UserState;
  }>();
  const redirect = useStatusOfElectionRedirect();

  useEffect(() => {
    if (redirect.length > 0) {
      navigate(redirect, { replace: true });
    }
  }, [redirect, navigate]);

  useEffect(() => {
    const resultStatus = async () => {
      await triggerRequest({
        params: {
          method: "GET",
          url: "/api/v1/oauth/me",
        },
      });
    };
    resultStatus();
  }, [triggerRequest]);

  useEffect(() => {
    if (response?.user) {
      dispatch(setUserInfo(response.user));
      dispatch(userAuthenticated(response.user));
    }
  }, [response, dispatch, navigate]);

  useEffect(() => {
    if (error) {
      dispatch(userNotAuthenticated());
      navigate("/signin");
    }
  }, [error, dispatch, navigate]);

  return <Paragraph>Logging you in...</Paragraph>;
}
