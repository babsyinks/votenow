import { getPageMeta } from "util/pageMeta";

import Main from "components/ui/Main";
import { userAuth } from "features/auth/userAuthSlice";
import HelpSection from "features/home/components/HelpSection";
import HeroSection from "features/home/components/HeroSection";
import IndustriesServedDetails from "features/home/components/IndustriesServedDetails";
import MiniFeatureSection from "features/home/components/MiniFeatureSection";
import TestimonialList from "features/home/components/TestimonialList";
import featureCardConfig from "features/home/data/featureCardConfig";
import MainFooter from "layout/MainFooter";
import MainHeader from "layout/MainHeader";
import { useSelector } from "react-redux";

export const meta = () =>
  getPageMeta({
    title:
      "VoteNow | Secure Online Voting for Associations, Schools and Churches",
    description:
      "Run secure online elections for your association, school, church or organization. Voters use any device, each person votes once, and results are counted instantly.",
    path: "/",
  });

export default function HomePage() {
  const userIsAuthenticated = useSelector(userAuth);

  return (
    <Main className="mnh-100vh">
      <MainHeader userIsAuthenticated={userIsAuthenticated} />
      <HeroSection userIsAuthenticated={userIsAuthenticated} />
      <MiniFeatureSection section={featureCardConfig.expect} />
      <TestimonialList />
      <MiniFeatureSection section={featureCardConfig.features} />
      <IndustriesServedDetails />
      <HelpSection />
      <MainFooter />
    </Main>
  );
}
