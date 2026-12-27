import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";

import { createPrimitiveComponent } from "../shared/createPrimitiveComponent";

import { buttonVariants } from "@/features/election-manager-dashboard/components/ui/Button";

export const AlertDialogAction = createPrimitiveComponent({
  primitive: AlertDialogPrimitive.Action,
  baseClass: buttonVariants(),
});
