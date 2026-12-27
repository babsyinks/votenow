import Block from "components/ui/Block";
import { BlockProps } from "components/ui/Block";
import useBreakpoint from "hooks/useBreakpoint";

import HelpMeansEmail from "./HelpMeansEmail";
import HelpMeansWhatsApp from "./HelpMeansWhatsApp";
import helpNums from "../data/helpNums";

function HelpMeans() {
  const breakpoint = useBreakpoint();
  let blockType: BlockProps["type"] = "flex-vert";
  if (breakpoint !== "mobile") blockType = "flex-horz-sa";
  return (
    <>
      <Block type={blockType} className="gap-1p5r mb-1p5r">
        {helpNums.map((phoneNumber, i) => (
          <HelpMeansWhatsApp
            phoneNumber={phoneNumber}
            helpDeskSlot={i + 1}
            key={i}
          />
        ))}
      </Block>
      <HelpMeansEmail />
    </>
  );
}

export default HelpMeans;
