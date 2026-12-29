"use client";

import { useRouter } from "next/navigation";
import * as z from "zod";
import { apiRequest, generalErrorMessage } from "@/lib/http/api-client";
import { ConfirmDeleteButton } from "./confirm-delete-button";

export function DeletePageButton({
  siteId,
  id,
  title,
}: {
  siteId: string;
  id: string;
  title: string;
}) {
  const router = useRouter();

  async function remove() {
    const result = await apiRequest(
      z.undefined(),
      `/api/v1/pages/${id}`,
      "DELETE",
    );

    // 404 znaczy, że ktoś usunął stronę wcześniej, więc cel jest osiągnięty.
    if (!result.ok && result.problem?.code !== "NOT_FOUND") {
      return generalErrorMessage(result.problem);
    }

    router.replace(`/admin/sites/${siteId}/pages`);
    router.refresh();
    return null;
  }

  return (
    <ConfirmDeleteButton
      label="Usuń stronę"
      title={`Usunąć stronę „${title}”?`}
      description="Strona i wszystkie jej sekcje znikną na stałe. Tej operacji nie można cofnąć."
      onConfirm={remove}
    />
  );
}
