import type { LucideIcon } from "lucide-react";
import { Card } from "features/election-manager-dashboard/components/ui/Card";

interface ElectionFigureProps {
  icon: LucideIcon;
  figure: string;
  caption: string;
}

export const ElectionFigure = ({
  icon: Icon,
  figure,
  caption,
}: ElectionFigureProps) => (
  <Card className="flex items-center gap-4 p-6">
    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-primary">
      <Icon className="size-6" aria-hidden="true" />
    </span>
    <p className="flex min-w-0 flex-col">
      <span className="text-3xl font-bold leading-tight tracking-tight">
        {figure}
      </span>
      <span className="text-muted-foreground">{caption}</span>
    </p>
  </Card>
);
