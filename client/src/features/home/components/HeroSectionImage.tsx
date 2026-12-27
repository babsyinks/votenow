import heroImage from "assets/images/vote-hero.png";
import Img from "components/ui/Img";

export default function HeroSectionImage() {
  return (
    <>
      <Img
        className="border-rounded-1r"
        src={heroImage}
        alt="Voting illustration"
      />
    </>
  );
}
