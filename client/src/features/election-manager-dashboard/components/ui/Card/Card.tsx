import { createDivComponent } from "../shared/createDivComponent";

export const Card = createDivComponent(
  "Card",
  "rounded-[20px] border bg-card text-card-foreground shadow-[0_8px_24px_rgba(29,78,216,0.08)]",
);
