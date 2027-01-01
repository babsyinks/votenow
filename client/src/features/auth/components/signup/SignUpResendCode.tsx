import Block from "components/ui/Block";
import Button from "components/ui/Button";
import FormError from "components/ui/FormError";
import Paragraph from "components/ui/Paragraph";
import ToastMessage from "components/ui/ToastMessage";
import { useAxios } from "hooks/useAxios";
import { usePending } from "hooks/usePending";
import { useToastMessage } from "hooks/useToastMessage";
import { useState } from "react";
import Countdown, { type CountdownRenderProps } from "react-countdown";

const RESEND_DELAY = 60 * 1000;

export interface SignUpResendCodeProps {
  /** The email to send another sign up code to. */
  email: string;
  /** Called once another code is sent. The codes sent before it no longer work. */
  onResent: () => void;
}

/**
 * Lets the user ask for another sign up code, a minute after the last one was sent. Until then, it
 * counts down the seconds left.
 */
export default function SignUpResendCode({
  email,
  onResent,
}: SignUpResendCodeProps) {
  const [resendAt, setResendAt] = useState(() => Date.now() + RESEND_DELAY);
  const { isPending, track } = usePending();
  const { triggerRequest, error, clearError } = useAxios<{
    success: boolean;
  }>();
  const { toast, triggerSuccessToast, toastDetailsSet } = useToastMessage();

  const resend = async () => {
    clearError();
    const sent = await track(
      triggerRequest({
        params: {
          method: "POST",
          url: "/api/v1/auth/request-signup-code",
          data: { email },
        },
      }),
    );
    if (!sent?.success) return;
    setResendAt(Date.now() + RESEND_DELAY);
    triggerSuccessToast(`A new code has been sent to ${email}`);
    onResent();
  };

  const renderCountdown = ({ total, completed }: CountdownRenderProps) =>
    completed ? (
      <Button
        className="link-btn text-blueviolet-mute td-none-with-hover fw-500 bg-transparent"
        onClick={resend}
        disabled={isPending}
        aria-busy={isPending}
      >
        Resend code
      </Button>
    ) : (
      <>Resend code in {total / 1000}s</>
    );

  return (
    <Block>
      {toastDetailsSet() && <ToastMessage toast={toast} />}
      <Paragraph className="text-sm-r ta-center">
        Didn&apos;t get the code?{" "}
        <Countdown key={resendAt} date={resendAt} renderer={renderCountdown} />
      </Paragraph>
      <FormError message={error?.message} />
    </Block>
  );
}
