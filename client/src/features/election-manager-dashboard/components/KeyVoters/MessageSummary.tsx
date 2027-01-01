import type { countMessages } from "features/election-manager-dashboard/helpers/keyDelivery";
import { Link } from "react-router-dom";

const count = (amount: number, noun: string) =>
  `${amount.toLocaleString()} ${amount === 1 ? noun : `${noun}s`}`;

interface MessageSummaryProps {
  counts: ReturnType<typeof countMessages>;
  smsCredits: number;
}

/** Says how many messages there are to send, what they cost, and who can't be reached. */
export const MessageSummary = ({
  counts: { emails, texts, unreachable },
  smsCredits,
}: MessageSummaryProps) => {
  const missingCredits = texts - smsCredits;

  return (
    <div role="status" className="flex flex-col gap-1">
      <p className="font-bold">
        {[
          emails > 0 && count(emails, "email"),
          texts > 0 && count(texts, "text"),
        ]
          .filter(Boolean)
          .join(" and ") || "Nothing to send"}
      </p>
      {texts > 0 && missingCredits <= 0 && (
        <p>
          Uses {count(texts, "SMS credit")} of {smsCredits.toLocaleString()}.
        </p>
      )}
      {missingCredits > 0 && texts > 0 && (
        <p className="text-red-700">
          You need {count(missingCredits, "more SMS credit")}.{" "}
          <Link to="/help" className="underline">
            Contact VoteNow to buy credits
          </Link>
        </p>
      )}
      {unreachable > 0 && (
        <p>
          {count(unreachable, "voter")} can&apos;t be reached this way and
          won&apos;t get a new key.
        </p>
      )}
    </div>
  );
};
