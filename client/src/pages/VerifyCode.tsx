import Paragraph from "components/ui/Paragraph";
import AuthButton from "features/auth/components/AuthButton";
import AuthFieldCode from "features/auth/components/AuthFieldCode";
import AuthFormError from "features/auth/components/AuthFormError";
import AuthFrame from "features/auth/components/AuthFrame";
import AuthHeading from "features/auth/components/AuthHeading";
import SignUpResendCode from "features/auth/components/signup/SignUpResendCode";
import { setUserJustVerified } from "features/auth/verificationSlice";
import { useAxios } from "hooks/useAxios";
import { usePending } from "hooks/usePending";
import { ShieldCheck } from "lucide-react";
import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useSearchParams, useNavigate } from "react-router-dom";

export default function VerifyCode() {
  const [code, setCode] = useState("");
  const [params] = useSearchParams();
  const email = params.get("email");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { response, triggerRequest, error, clearError } = useAxios<{
    success: boolean;
  }>();
  const { isPending, track } = usePending();

  useEffect(() => {
    if (!email) {
      navigate("/signup-start");
    }
  });

  useEffect(() => {
    if (response?.success && email) {
      dispatch(setUserJustVerified(response.success));
      navigate(`/register?email=${encodeURIComponent(email)}`, {
        replace: true,
      });
    }
  }, [response, email, navigate, dispatch]);

  async function verify() {
    clearError();
    await track(
      triggerRequest({
        params: {
          method: "POST",
          url: "/api/v1/auth/verify-signup-code",
          data: { email, code },
        },
      }),
    );
  }

  function changeCode(newCode: string) {
    clearError();
    setCode(newCode);
  }

  return (
    <AuthFrame>
      <AuthHeading>Enter the 6-digit code sent to</AuthHeading>
      {email && (
        <Paragraph
          className="text-base-r fw-500 text-grey-soft ta-center mb-1p5r"
          style={{ overflowWrap: "anywhere" }}
        >
          {email}
        </Paragraph>
      )}
      <AuthFieldCode
        value={code}
        onChange={(e) => changeCode(e.target.value)}
        isInvalid={Boolean(error)}
      />
      <AuthFormError message={error ? "Invalid sign up code!" : undefined} />
      <AuthButton
        onClick={verify}
        disabled={code.length !== 6}
        // The next page may take a moment to open after the code is accepted
        isLoading={isPending || Boolean(response?.success)}
      >
        <ShieldCheck aria-hidden="true" />
        Verify
      </AuthButton>
      {email && (
        <SignUpResendCode email={email} onResent={() => changeCode("")} />
      )}
    </AuthFrame>
  );
}
