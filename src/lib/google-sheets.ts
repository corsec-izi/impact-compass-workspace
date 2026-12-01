import { SHEET_TABS } from "@/lib/sheet-data";
import type { SheetTabs } from "@/lib/sheet-data";

/**
 * Reads the master spreadsheet with a Google service account, so the file can
 * stay private: it only needs to be shared with the service account's email.
 * Uses Web Crypto, which works on both Node and edge runtimes.
 */

export type SheetConfig = {
  spreadsheetId: string;
  clientEmail: string;
  privateKey: string;
};

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE = [
  "https://www.googleapis.com/auth/spreadsheets.readonly",
  "https://www.googleapis.com/auth/drive.readonly",
].join(" ");

export function sheetConfigFromEnv(env: Record<string, string | undefined>): SheetConfig | null {
  const spreadsheetId = env["GOOGLE_SHEET_ID"]?.trim();
  const clientEmail = env["GOOGLE_CLIENT_EMAIL"]?.trim();
  const privateKey = env["GOOGLE_PRIVATE_KEY"];
  if (!spreadsheetId || !clientEmail || !privateKey) return null;
  return {
    spreadsheetId: extractSpreadsheetId(spreadsheetId),
    clientEmail,
    // Keys pasted from the JSON file keep "\n" as two characters.
    privateKey: privateKey.replace(/\\n/g, "\n").replace(/^"|"$/g, ""),
  };
}

/** Accepts either the bare ID or the full browser link to the spreadsheet. */
export function extractSpreadsheetId(value: string) {
  return value.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/)?.[1] ?? value;
}

const base64Url = (bytes: Uint8Array) => {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

async function signedAssertion(config: SheetConfig, now: number) {
  const encoder = new TextEncoder();
  const header = base64Url(encoder.encode(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const claims = base64Url(
    encoder.encode(
      JSON.stringify({
        iss: config.clientEmail,
        scope: SCOPE,
        aud: TOKEN_URL,
        iat: now,
        exp: now + 3600,
      }),
    ),
  );
  const pem = config.privateKey.replace(/-----[^-]+-----/g, "").replace(/\s/g, "");
  const der = Uint8Array.from(atob(pem), (char) => char.charCodeAt(0));
  const key = await crypto.subtle.importKey(
    "pkcs8",
    der,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    encoder.encode(`${header}.${claims}`),
  );
  return `${header}.${claims}.${base64Url(new Uint8Array(signature))}`;
}

/** Signs in as the service account; the token reads Sheets and Drive, never writes. */
export async function getAccessToken(config: SheetConfig, fetcher: typeof fetch = fetch) {
  const assertion = await signedAssertion(config, Math.floor(Date.now() / 1000));
  const tokenResponse = await fetcher(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }).toString(),
  });
  if (!tokenResponse.ok) throw new Error(`Google sign-in failed (${tokenResponse.status})`);
  const { access_token: token } = (await tokenResponse.json()) as { access_token?: string };
  if (!token) throw new Error("Google sign-in returned no token");
  return token;
}

export async function fetchSheetTabs(
  config: SheetConfig,
  fetcher: typeof fetch = fetch,
  accessToken?: string,
): Promise<SheetTabs> {
  const token = accessToken ?? (await getAccessToken(config, fetcher));

  const tabs = Object.values(SHEET_TABS);
  const query = new URLSearchParams({
    valueRenderOption: "UNFORMATTED_VALUE",
    dateTimeRenderOption: "SERIAL_NUMBER",
  });
  for (const tab of tabs) query.append("ranges", `'${tab.replace(/'/g, "''")}'`);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.spreadsheetId)}/values:batchGet?${query}`;
  const response = await fetcher(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error(`Spreadsheet could not be read (${response.status})`);
  const body = (await response.json()) as {
    valueRanges?: Array<{ range?: string; values?: unknown[][] }>;
  };

  const result: SheetTabs = {};
  (body.valueRanges ?? []).forEach((range, index) => {
    const tab = tabs[index];
    if (tab) result[tab] = range.values ?? [];
  });
  return result;
}
