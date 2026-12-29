import Block from "components/ui/Block";

import styles from "./HelpMeans.module.css";
import HelpMeansEmail from "./HelpMeansEmail";
import HelpMeansWhatsApp from "./HelpMeansWhatsApp";
import helpNums from "../data/helpNums";

function HelpMeans() {
  return (
    <>
      <Block type="flex" className={`gap-1p5r mb-1p5r ${styles.desks}`}>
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
