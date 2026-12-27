import Block from "components/ui/Block";
import ToastMessage from "components/ui/ToastMessage";
import { useAxios } from "hooks/useAxios";
import { useToastMessage } from "hooks/useToastMessage";
import { ArrowRight } from "lucide-react";
import { useState, useEffect, ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";

import AuthButton from "../AuthButton";
import AuthFieldEmail from "../AuthFieldEmail";

/**
 * This component requests the email of the user signing up so that the sign up code can be
 * sent to it.
 */
export default function SignUpStartAccountDoesNotExist(): JSX.Element {
  const [email, setEmail] = useState<string>("");

  const navigate = useNavigate();
  const { response, triggerRequest, error } = useAxios<{
    success: boolean;
  }>();
  const { toast, triggerFailureToast, toastDetailsSet } = useToastMessage();

  useEffect(() => {
    if (response?.success) {
      navigate(`/verify-code?email=${encodeURIComponent(email)}`);
    }
  }, [response, email, navigate]);

  useEffect(() => {
    if (error) {
      triggerFailureToast(error.message);
    }
  }, [error, triggerFailureToast]);

  const requestSignUpCode = async (): Promise<void> => {
    await triggerRequest({
      params: {
        method: "POST",
        url: "/api/v1/auth/request-signup-code",
        data: { email },
      },
    });
  };

  const handleEmailChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setEmail(e.target.value);
  };

  return (
    <Block className="mt-1r">
      {toastDetailsSet() && <ToastMessage toast={toast} />}
      <AuthFieldEmail value={email} onChange={handleEmailChange} />
      <AuthButton onClick={requestSignUpCode}>
        Next
        <ArrowRight aria-hidden="true" />
      </AuthButton>
    </Block>
  );
}
