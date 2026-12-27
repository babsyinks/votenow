import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
import { cn } from "features/election-manager-dashboard/lib/utils";

import { createPrimitiveComponent } from "../shared/createPrimitiveComponent";

import { buttonVariants } from "@/features/election-manager-dashboard/components/ui/Button";

export const AlertDialogCancel = createPrimitiveComponent({
  primitive: AlertDialogPrimitive.Cancel,
  baseClass: cn(buttonVariants({ variant: "outline" }), "mt-2 sm:mt-0"),
});
