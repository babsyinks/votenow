import Block from "components/ui/Block";
import { useAxios } from "hooks/useAxios";
import { usePending } from "hooks/usePending";
import { ArrowRight } from "lucide-react";
import { useState, useEffect, ChangeEvent, type JSX } from "react";
import { useNavigate } from "react-router-dom";

import AuthButton from "../AuthButton";
import AuthFieldEmail from "../AuthFieldEmail";
import AuthFormError from "../AuthFormError";

/**
 * This component requests the email of the user signing up so that the sign up code can be
 * sent to it.
 */
export default function SignUpStartAccountDoesNotExist(): JSX.Element {
  const [email, setEmail] = useState<string>("");

  const navigate = useNavigate();
  const { response, triggerRequest, error, clearError } = useAxios<{
    success: boolean;
  }>();
  const { isPending, track } = usePending();

  useEffect(() => {
    if (response?.success) {
      navigate(`/verify-code?email=${encodeURIComponent(email)}`);
    }
  }, [response, email, navigate]);

  const requestSignUpCode = async (): Promise<void> => {
    clearError();
    await track(
      triggerRequest({
        params: {
          method: "POST",
          url: "/api/v1/auth/request-signup-code",
          data: { email },
        },
      }),
    );
  };

  const handleEmailChange = (e: ChangeEvent<HTMLInputElement>): void => {
    clearError();
    setEmail(e.target.value);
  };

  return (
    <Block className="mt-1r">
      <AuthFieldEmail
        value={email}
        onChange={handleEmailChange}
        isInvalid={Boolean(error)}
      />
      <AuthFormError message={error?.message} />
      <AuthButton
        onClick={requestSignUpCode}
        // The next page may take a moment to open after the code is sent
        isLoading={isPending || Boolean(response?.success)}
      >
        Next
        <ArrowRight aria-hidden="true" />
      </AuthButton>
    </Block>
  );
}
