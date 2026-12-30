import { useChangeRequest } from "features/election-manager-dashboard/hooks/useChangeRequest";
import { shrinkPicture } from "features/user/helpers/shrinkPicture";
import { useState } from "react";

import type { DashboardUser } from "../types/dashboardTypes";

/** Saves the user's name and picture, and makes the picture smaller first if it is too heavy. */
export const useSaveProfile = () => {
  const [isShrinking, setIsShrinking] = useState(false);
  const { isSaving, send, errorMessage, showError, clearError } =
    useChangeRequest<{ user: DashboardUser }>();

  /** Resolves to the user's new details, or to null when they could not be saved. */
  const saveProfile = async (data: FormData): Promise<DashboardUser | null> => {
    const picture = data.get("picture");
    if (picture instanceof File && picture.size > 0) {
      clearError();
      setIsShrinking(true);
      try {
        data.set("picture", await shrinkPicture(picture));
      } catch {
        showError("This picture can't be opened. Choose another one.");
        return null;
      } finally {
        setIsShrinking(false);
      }
    } else {
      data.delete("picture"); // Without a choice, forms send an empty file.
    }

    const saved = await send(
      {
        params: { method: "PATCH", url: "/api/v1/profile", data },
        useDefaultJsonHeader: false,
      },
      "Your profile was updated",
    );
    return saved?.user ?? null;
  };

  return {
    isSaving: isShrinking || isSaving,
    /** Why the profile could not be saved. */
    errorMessage,
    clearError,
    saveProfile,
  };
};
