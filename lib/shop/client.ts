
export type ShiftMutation =
  | { action: "startShift" }
  | { action: "endShift" };

export async function patchShift(
  mutation: ShiftMutation
): Promise<void> {
  const response = await fetch("/api/shop/shift", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(mutation),
  });

  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as {
      error?: string;
    };

    throw new Error(
      data.error ?? "Could not update shift."
    );
  }
}
