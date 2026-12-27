import HelpFootNote from "features/help/components/HelpFootNote";
import HelpMeans from "features/help/components/HelpMeans";
import HelpMessage from "features/help/components/HelpMessage";
import MultiLayerWrapper from "layout/MultiLayerWrapper";
import React from "react";

function Help() {
  return (
    <MultiLayerWrapper>
      <HelpMessage />
      <HelpMeans />
      <HelpFootNote />
    </MultiLayerWrapper>
  );
}

export default Help;
