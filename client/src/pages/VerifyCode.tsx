import Paragraph from "components/ui/Paragraph";
import ToastMessage from "components/ui/ToastMessage";
import AuthButton from "features/auth/components/AuthButton";
import AuthFieldCode from "features/auth/components/AuthFieldCode";
import AuthFrame from "features/auth/components/AuthFrame";
import AuthHeading from "features/auth/components/AuthHeading";
import { setUserJustVerified } from "features/auth/verificationSlice";
import { useAxios } from "hooks/useAxios";
import { useToastMessage } from "hooks/useToastMessage";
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
  const { response, triggerRequest, error } = useAxios<{
    success: boolean;
  }>();
  const { toast, triggerFailureToast, toastDetailsSet } = useToastMessage();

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

  useEffect(() => {
    if (error) {
      triggerFailureToast("Invalid sign up code!");
    }
  }, [error, triggerFailureToast]);

  async function verify() {
    await triggerRequest({
      params: {
        method: "POST",
        url: "/api/v1/auth/verify-signup-code",
        data: { email, code },
      },
    });
  }

  return (
    <AuthFrame>
      {toastDetailsSet() && <ToastMessage toast={toast} />}
      <AuthHeading>Enter the 6-digit code sent to</AuthHeading>
      {email && (
        <Paragraph className="text-2xl-r fw-600 fs-italic">{email}</Paragraph>
      )}
      <AuthFieldCode value={code} onChange={(e) => setCode(e.target.value)} />
      <AuthButton onClick={verify} disabled={code.length !== 6}>
        <ShieldCheck aria-hidden="true" />
        Verify
      </AuthButton>
    </AuthFrame>
  );
}
