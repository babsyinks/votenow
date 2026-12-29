import { getPageMeta } from "util/pageMeta";

import type { AppDispatch } from "app/rootReducer";
import Main from "components/ui/Main";
import { userAuth } from "features/auth/userAuthSlice";
import ElectionStatusIndicator from "features/home/components/ElectionStatusIndicator";
import HelpSection from "features/home/components/HelpSection";
import HeroSection from "features/home/components/HeroSection";
import IndustriesServedDetails from "features/home/components/IndustriesServedDetails";
import MiniFeatureSection from "features/home/components/MiniFeatureSection";
import TestimonialList from "features/home/components/TestimonialList";
import featureCardConfig from "features/home/data/featureCardConfig";
import { fetchThenSetCurrentTimerStatus } from "features/timer/timerSlice";
import MainFooter from "layout/MainFooter";
import MainHeader from "layout/MainHeader";
import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";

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
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(fetchThenSetCurrentTimerStatus());
  }, [dispatch]);

  return (
    <Main className="mnh-100vh">
      <MainHeader userIsAuthenticated={userIsAuthenticated} />
      <ElectionStatusIndicator />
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
