import { useAxios } from "hooks/useAxios";
import { useState } from "react";

import { ROLE_LABELS, getPlanLabel } from "../helpers/managedUserLabels";
import type {
  ManagedUser,
  SetOrganizationRole,
} from "../types/managedUserTypes";

/**
 * Saves changes to one user's plan and organization roles. After each change, onUserChange receives
 * the updated user and successMessage says what was done.
 */
export const useUpdateManagedUser = (
  userId: string,
  onUserChange: (user: ManagedUser) => void,
) => {
  const { error, triggerRequest } = useAxios<ManagedUser>();
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const save = async (
    method: "PATCH" | "PUT",
    path: string,
    data: object,
    message: string,
  ) => {
    setIsSaving(true);
    setSuccessMessage("");
    const user = await triggerRequest({
      params: { method, url: `/api/v1/admin/users/${userId}/${path}`, data },
    });
    if (user) {
      onUserChange(user);
      setSuccessMessage(message);
    }
    setIsSaving(false);
    return user;
  };

  const changePlan = (plan: string) =>
    save("PATCH", "plan", { plan }, `Plan changed to ${getPlanLabel(plan)}.`);

  const setOrganizationRole: SetOrganizationRole = (organization, role) =>
    save(
      "PUT",
      `organizations/${organization.organizationId}`,
      { role },
      `Role in ${organization.name} is now ${ROLE_LABELS[role]}.`,
    );

  return {
    isSaving,
    errorMessage: isSaving ? "" : error?.message,
    successMessage,
    changePlan,
    setOrganizationRole,
  };
};
