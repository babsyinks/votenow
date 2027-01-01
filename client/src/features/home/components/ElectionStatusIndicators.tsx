import type { DashboardResponse } from "features/dashboard/types/dashboardTypes";
import { useAxios } from "hooks/useAxios";
import { useEffect } from "react";

import ElectionStatusList from "./ElectionStatusList";

/**
 * Tells signed-in users how many of their elections are coming up, live or recently ended. It shows
 * nothing if their elections can't be loaded, as the homepage works without them.
 */
export default function ElectionStatusIndicators() {
  const { response, triggerRequest } = useAxios<DashboardResponse>();

  useEffect(() => {
    void triggerRequest({
      params: { method: "GET", url: "/api/v1/dashboard" },
    });
  }, [triggerRequest]);

  if (!response) return null;
  const { upcoming, active, concluded } = response.elections;
  return (
    <ElectionStatusList elections={[...upcoming, ...active, ...concluded]} />
  );
}
