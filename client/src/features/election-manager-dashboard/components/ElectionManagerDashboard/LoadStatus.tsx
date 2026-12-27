import { RotateCw } from "lucide-react";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { Skeleton } from "features/election-manager-dashboard/components/ui/Skeleton";

interface LoadStatusProps {
  /** What is loading, e.g. "your organizations". */
  label: string;
  hasError: boolean;
  onRetry: () => void;
}

/** Stands in for content that is still loading or could not load. */
export const LoadStatus = ({ label, hasError, onRetry }: LoadStatusProps) => {
  if (hasError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-4 rounded-[20px] border bg-card p-8"
      >
        <p>
          We couldn&apos;t load {label}. Check your connection and try again.
        </p>
        <Button onClick={onRetry}>
          <RotateCw aria-hidden="true" />
          Try again
        </Button>
      </div>
    );
  }
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Loading {label}</span>
      <Skeleton className="h-10 w-1/3 bg-blue-100" />
      <Skeleton className="h-96 w-full rounded-[28px] bg-blue-100" />
    </div>
  );
};
