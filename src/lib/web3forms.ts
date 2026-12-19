const ENDPOINT = "https://api.web3forms.com/submit";

// Web3Forms access keys are public by design: they can only deliver to the inbox
// they were registered with. The env var lets a deploy override it.
const ACCESS_KEY: string =
  import.meta.env["VITE_WEB3FORMS_KEY"] ?? "80e269fc-2c32-48f9-a47a-f13fd90408d1";

export interface Web3FormsPayload {
  subject: string;
  name: string;
  email?: string;
  fields: Record<string, string | undefined>;
}

export async function sendWeb3Form({
  subject,
  name,
  email,
  fields,
}: Web3FormsPayload): Promise<void> {
  const cleanFields = Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value && value.trim() !== ""),
  );

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: ACCESS_KEY,
      subject,
      from_name: name,
      name,
      ...(email ? { email, replyto: email } : {}),
      ...cleanFields,
    }),
  });

  const result: { success?: boolean; message?: string } = await response.json().catch(() => ({}));

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Could not send your request.");
  }
}
