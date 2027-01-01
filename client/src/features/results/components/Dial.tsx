import SoftDial from "components/ui/SoftDial";
import type { ReactNode } from "react";

import { getDialBackground, type DialPart } from "../helpers/getDialBackground";

interface DialProps {
  parts: DialPart[];
  /** Shown in the middle. */
  children: ReactNode;
}

/** A soft ring that is divided by votes. It is only for the eye, so say the same in text. */
export default function Dial({ parts, children }: DialProps) {
  return (
    <SoftDial ring={getDialBackground(parts)} aria-hidden="true">
      {children}
    </SoftDial>
  );
}
