import { useCallback, useEffect, useState } from "react";
import type { Organization } from "features/election-manager-dashboard/types/organization.type";
import { useAxios } from "hooks/useAxios";

interface OrganizationResponse {
  organization_id: string;
  name: string;
  description?: string;
}

const byName = (a: Organization, b: Organization) =>
  a.name.localeCompare(b.name);

/** Loads the organizations the signed-in user manages, by name. They are null until loaded. */
export const useOrganizations = () => {
  const [organizations, setOrganizations] = useState<Organization[] | null>(
    null,
  );
  const { error, triggerRequest } = useAxios<OrganizationResponse[]>();

  const reload = useCallback(async () => {
    const result = await triggerRequest({
      params: {
        method: "GET",
        url: "/api/v1/organization?role=election-manager",
      },
    });
    if (!result) return;
    setOrganizations(
      result
        .map(({ organization_id, name, description }) => ({
          id: organization_id,
          name,
          description: description ?? "",
        }))
        .sort(byName),
    );
  }, [triggerRequest]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const addOrganization = (organization: Organization) =>
    setOrganizations((current) =>
      [...(current ?? []), organization].sort(byName),
    );

  return { organizations, hasError: Boolean(error), reload, addOrganization };
};
