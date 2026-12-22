// Run only after the caller has validated the JWT with Supabase Auth getUser().
export async function enforceMfaAal2IfEnrolled(
  supabaseUrl: string,
  publishableKey: string,
  authorization: string,
): Promise<boolean> {
  const token = authorization.replace(/^Bearer\s+/i, "");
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

  const response = await fetch(supabaseUrl + "/auth/v1/factors", {
    method: "GET",
    headers: {
      apikey: publishableKey,
      Authorization: authorization,
      Accept: "application/json",
    },
  });
  if (!response.ok) throw new Error("MFA_FACTOR_LOOKUP_FAILED");
  const factorData = await response.json();
  if (!Array.isArray(factorData?.all) && !Array.isArray(factorData?.totp)) throw new Error("MFA_FACTOR_RESPONSE_INVALID");
  const factors = Array.isArray(factorData?.totp)
    ? factorData.totp
    : Array.isArray(factorData?.all) ? factorData.all : [];
  const hasVerifiedTotp = factors.some((factor: any) =>
    factor?.factor_type === "totp" && factor?.status === "verified"
  );

  // Accounts without MFA retain their current email/password experience.
  // Accounts with a verified factor must present an AAL2 token.
  return !hasVerifiedTotp || claims.aal === "aal2";
}
