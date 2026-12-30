import FormError from "components/ui/FormError";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import {
  buildWhatsAppLink,
  KEY_VOTERS_URL,
} from "features/election-manager-dashboard/helpers/keyDelivery";
import { useChangeRequest } from "features/election-manager-dashboard/hooks/useChangeRequest";
import type { KeyVoter } from "features/election-manager-dashboard/types/keyVoter.type";
import { KeyRound, MessageCircle } from "lucide-react";
import { useState } from "react";

import { KeyWarning } from "./KeyWarning";

interface WhatsAppMessageProps {
  electionId: string;
  voter: KeyVoter;
  onKeyMade: () => void;
  onOpened: () => void;
}

/**
 * Makes a key first, then offers a link to WhatsApp. Browsers block pages that open by themselves
 * after a request.
 */
export const WhatsAppMessage = ({
  electionId,
  voter,
  onKeyMade,
  onOpened,
}: WhatsAppMessageProps) => {
  const [link, setLink] = useState("");
  const { isSaving, send, errorMessage } = useChangeRequest<{
    phone: string;
    message: string;
  }>();

  const makeKey = async () => {
    const made = await send({
      params: {
        method: "POST",
        url: `${KEY_VOTERS_URL}/whatsapp`,
        data: { electionId, keyVoterId: voter.id },
      },
    });
    if (!made) return;
    setLink(buildWhatsAppLink(made.phone, made.message));
    onKeyMade();
  };

  if (link) {
    return (
      <div className="flex flex-col gap-5">
        <p role="status">The key is ready. Send the message in WhatsApp.</p>
        <Button asChild className="self-end">
          <a href={link} target="_blank" rel="noreferrer" onClick={onOpened}>
            <MessageCircle aria-hidden="true" />
            Open WhatsApp
          </a>
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      <KeyWarning voters={[voter]} />
      <FormError message={errorMessage} />
      <Button
        className="self-end"
        disabled={isSaving}
        aria-busy={isSaving}
        onClick={() => void makeKey()}
      >
        <KeyRound aria-hidden="true" />
        {isSaving ? "Making a key..." : "Make a key"}
      </Button>
    </div>
  );
};
