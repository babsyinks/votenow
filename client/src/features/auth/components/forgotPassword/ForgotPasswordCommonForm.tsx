import Block from "components/ui/Block";
import Paragraph from "components/ui/Paragraph";
import ToastMessage from "components/ui/ToastMessage";
import { useAxios } from "hooks/useAxios";
import { usePending } from "hooks/usePending";
import { useToastMessage } from "hooks/useToastMessage";
import type { LucideIcon } from "lucide-react";
import { useState, useEffect, ReactNode } from "react";

import AuthAlternativeAccessMeans from "../AuthAlternativeAccessMeans";
import AuthButton from "../AuthButton";
import AuthFormError from "../AuthFormError";

export interface ForgotPasswordCommonFormProps {
  path: string;
  data: Record<string, string | undefined>;
  buttonLabel: string;
  buttonIcon: LucideIcon;
  buttonDisabled?: boolean;
  clearField: () => void;
  /** The fields. A function gets whether the server refused what was entered. */
  children: ReactNode | ((isInvalid: boolean) => ReactNode);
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

  const { response, triggerRequest, error, clearError } = useAxios<{
    message: string;
  }>();
  const { isPending, track } = usePending();
  const { toast, triggerSuccessToast, toastDetailsSet } = useToastMessage();

  useEffect(() => {
    if (response?.message) {
      const successStatusMessage =
        path === "/forgot-password"
          ? "Check your inbox and spam folder. The link expires in 10 minutes. If it hasn't come in a few minutes, request another one"
          : "Click to sign in";
      triggerSuccessToast(response.message);
      clearField();
      setMessage(successStatusMessage);
    }
  }, [response, clearField, path, triggerSuccessToast]);

  const forgotPasswordHandler = async () => {
    clearError();
    await track(
      triggerRequest({
        params: {
          method: "POST",
          url: `/api/v1/auth${path}`,
          data,
        },
      }),
    );
  };

  return (
    <Block className="mt-1r">
      {toastDetailsSet() && <ToastMessage toast={toast} />}
      <Block onChange={clearError}>
        {typeof children === "function" ? children(Boolean(error)) : children}
      </Block>
      <AuthFormError message={error?.message} />
      <AuthButton
        onClick={forgotPasswordHandler}
        disabled={buttonDisabled}
        isLoading={isPending}
      >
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
