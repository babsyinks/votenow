import Block from "components/ui/Block";
import Paragraph from "components/ui/Paragraph";
import ToastMessage from "components/ui/ToastMessage";
import { useAxios } from "hooks/useAxios";
import { useToastMessage } from "hooks/useToastMessage";
import type { LucideIcon } from "lucide-react";
import { useState, useEffect, ReactNode } from "react";

import AuthAlternativeAccessMeans from "../AuthAlternativeAccessMeans";
import AuthButton from "../AuthButton";

export interface ForgotPasswordCommonFormProps {
  path: string;
  data: Record<string, string | undefined>;
  buttonLabel: string;
  buttonIcon: LucideIcon;
  buttonDisabled?: boolean;
  clearField: () => void;
  children: ReactNode;
}

export default function ForgotPasswordCommonForm({
  path,
  data,
  buttonLabel,
  buttonIcon: ButtonIcon,
  buttonDisabled = false,
  clearField,
  children,
}: ForgotPasswordCommonFormProps) {
  const [message, setMessage] = useState<string>("");

  const { response, triggerRequest, error } = useAxios<{
    message: string;
  }>();
  const { toast, triggerSuccessToast, triggerFailureToast, toastDetailsSet } =
    useToastMessage();

  useEffect(() => {
    if (response?.message) {
      const successStatusMessage =
        path === "/forgot-password"
          ? "The link is in your inbox or spam folder. It will expire in 10 minutes"
          : "Click to sign in";
      triggerSuccessToast(response.message);
      clearField();
      setMessage(successStatusMessage);
    }
  }, [response, clearField, path, triggerSuccessToast]);

  useEffect(() => {
    if (error) {
      triggerFailureToast(error.message);
    }
  }, [error, triggerFailureToast]);

  const forgotPasswordHandler = async () => {
    await triggerRequest({
      params: {
        method: "POST",
        url: `/api/v1/auth${path}`,
        data,
      },
    });
  };

  return (
    <Block className="mt-1r">
      {toastDetailsSet() && <ToastMessage toast={toast} />}
      {children}
      <AuthButton onClick={forgotPasswordHandler} disabled={buttonDisabled}>
        <ButtonIcon aria-hidden="true" />
        {buttonLabel}
      </AuthButton>
      {message &&
        (path === "/forgot-password" ? (
          <Paragraph className="ta-center">{message}</Paragraph>
        ) : (
          <AuthAlternativeAccessMeans btnLabel={message} route="/signin" />
        ))}
    </Block>
  );
}
