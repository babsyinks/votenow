import { ManifestoControl } from "features/election/types/manifestoControlType";
import { BookOpen, X } from "lucide-react";
import React from "react";

import ContestantButtonManifestoTemplate from "./ContestantButtonManifestoTemplate";

export interface ContestantButtonManifestoProps {
  manifestoControl: ManifestoControl;
  /** Keeps the manifesto closed, e.g. because it would take the place of the cancel button. */
  isDisabled?: boolean;
}

/**
 * This component represents the button that can show or hide the manifesto of a single contestant
 * when clicked.
 */
const ContestantButtonManifesto: React.FC<ContestantButtonManifestoProps> = ({
  manifestoControl,
  isDisabled,
}) => {
  const { showManifesto, setShowManifesto } = manifestoControl;

  if (!showManifesto) {
    return (
      <ContestantButtonManifestoTemplate
        handler={() => setShowManifesto(true)}
        className="swp-col-blv"
        disabled={isDisabled}
      >
        <BookOpen aria-hidden="true" />
        Read Manifesto
      </ContestantButtonManifestoTemplate>
    );
  } else {
    return (
      <ContestantButtonManifestoTemplate
        handler={() => setShowManifesto(false)}
        className="swp-col-crm"
        style={{ marginTop: "5px" }}
      >
        <X aria-hidden="true" />
        Close Manifesto
      </ContestantButtonManifestoTemplate>
    );
  }
};

export default ContestantButtonManifesto;
