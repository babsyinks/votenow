import WhatsAppIcon from "components/icons/WhatsAppIcon";
import A from "components/ui/A";
import Block from "components/ui/Block";
import Button from "components/ui/Button";

import type { helpNumsTypes } from "../data/helpNums";

export interface HelpMeansWhatsAppProps {
  phoneNumber: helpNumsTypes[number];
  helpDeskSlot: number;
}

function HelpMeansWhatsApp({
  phoneNumber,
  helpDeskSlot,
}: HelpMeansWhatsAppProps) {
  const animation = helpDeskSlot === 1 ? "slideInLeft" : "slideInRight";
  return (
    <>
      <>
        <Block type="flex-vert" className={animation}>
          <A
            href={`https://api.whatsapp.com/send?phone=${phoneNumber}`}
            target="_blank"
          >
            <Button className="primary-btn-2">
              {`Chat Help Desk ${helpDeskSlot}`}
              <WhatsAppIcon />
            </Button>
          </A>
        </Block>
      </>
    </>
  );
}

export default HelpMeansWhatsApp;
