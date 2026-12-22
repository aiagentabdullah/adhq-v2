// Run only after the caller has validated the JWT with Supabase Auth getUser().
export async function enforceMfaAal2IfEnrolled(
  supabaseUrl: string,
  publishableKey: string,
  authorization: string,
): Promise<boolean> {
  const token = authorization.replace(/^Bearer\\s+/i, "");
  const payloadPart = token.split(".")[1];
  if (!payloadPart) throw new Error("MFA_JWT_INVALID");

  let claims: Record<string, unknown>;
  try {
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    claims = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new Error("MFA_JWT_INVALID");
  }

  // Read the verified-factor state through a narrowly scoped, auth.uid()-bound
  // database RPC. The Auth /factors collection endpoint does not support GET
  // on this project's Auth API and returns 405.
  const response = await fetch(supabaseUrl + "/rest/v1/rpc/hq_user_requires_mfa", {
    method: "POST",
    headers: {
      apikey: publishableKey,
      Authorization: authorization,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: "{}",
  });
  if (!response.ok) throw new Error("MFA_STATUS_LOOKUP_FAILED_" + response.status);

  const requiresMfa = await response.json();
  if (typeof requiresMfa !== "boolean") throw new Error("MFA_STATUS_RESPONSE_INVALID");

  // Accounts without a verified factor retain their existing email/password
  // experience. Enrolled accounts must present an AAL2 token.
  return !requiresMfa || claims.aal === "aal2";
}
