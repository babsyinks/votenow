import type {
  AppSentChannel,
  KeyVoterList,
} from "features/election-manager-dashboard/types/keyVoter.type";

interface MessagePreviewProps {
  preview: KeyVoterList["preview"];
  channels: AppSentChannel[];
}

/** Shows what voters receive, with made-up codes. */
export const MessagePreview = ({ preview, channels }: MessagePreviewProps) => {
  if (channels.length === 0) return null;
  return (
    <section aria-label="Preview" className="flex flex-col gap-2">
      <h3 className="font-bold">What voters get</h3>
      {channels.includes("email") && (
        <p className="break-words rounded-2xl bg-blue-50 p-4">
          An email titled &quot;{preview.emailSubject}&quot;, with a button that
          opens the voter&apos;s personal link and both codes.
        </p>
      )}
      {channels.includes("sms") && (
        <p className="break-words rounded-2xl bg-blue-50 p-4">{preview.sms}</p>
      )}
      <p className="text-sm text-muted-foreground">
        {channels.includes("sms") && "The codes in this example are made up."}
      </p>
    </section>
  );
};
