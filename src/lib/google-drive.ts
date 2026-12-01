/**
 * Program photos kept in Google Drive. The admin drops pictures into one subfolder per
 * program inside the folder "Dokumentasi Dashboard ULZ", shared with the service account.
 */

export const DOCUMENTATION_FOLDER = "Dokumentasi Dashboard ULZ";
const FOLDER_TYPE = "application/vnd.google-apps.folder";
const DRIVE_FILES = "https://www.googleapis.com/drive/v3/files";

export type DriveFolder = { id: string; name: string };
export type DrivePhoto = {
  id: string;
  name: string;
  mimeType: string;
  createdTime: string;
  size?: string;
  thumbnailLink?: string;
  parents?: string[];
  imageMediaMetadata?: { time?: string };
};
export type DocumentationListing = {
  root: DriveFolder | null;
  folders: DriveFolder[];
  photos: DrivePhoto[];
};

const quote = (value: string) => `'${value.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;

async function listFiles<T>(token: string, q: string, fields: string, fetcher: typeof fetch) {
  const files: T[] = [];
  let pageToken: string | undefined;
  do {
    const params = new URLSearchParams({
      q,
      fields: `nextPageToken, files(${fields})`,
      pageSize: "1000",
      orderBy: "createdTime desc",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
    });
    if (pageToken) params.set("pageToken", pageToken);
    const response = await fetcher(`${DRIVE_FILES}?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Google Drive answered ${response.status}`);
    const body = (await response.json()) as { files?: T[]; nextPageToken?: string };
    files.push(...(body.files ?? []));
    pageToken = body.nextPageToken;
  } while (pageToken && files.length < 5000);
  return files;
}

/** Accepts the folder link or its bare ID. */
export function extractFolderId(value: string) {
  return value.match(/\/folders\/([a-zA-Z0-9_-]+)/)?.[1] ?? value.trim();
}

export async function listDocumentation(
  token: string,
  folderId: string | null,
  fetcher: typeof fetch = fetch,
): Promise<DocumentationListing> {
  let root: DriveFolder | null = folderId ? { id: folderId, name: DOCUMENTATION_FOLDER } : null;
  if (!root) {
    const found = await listFiles<DriveFolder>(
      token,
      `name = ${quote(DOCUMENTATION_FOLDER)} and mimeType = '${FOLDER_TYPE}' and trashed = false`,
      "id, name",
      fetcher,
    );
    root = found[0] ?? null;
  }
  if (!root) return { root: null, folders: [], photos: [] };

  const folders = await listFiles<DriveFolder>(
    token,
    `${quote(root.id)} in parents and mimeType = '${FOLDER_TYPE}' and trashed = false`,
    "id, name",
    fetcher,
  );
  if (!folders.length) return { root, folders, photos: [] };

  // Drive limits the length of one search, so ask about the folders in groups.
  const photos: DrivePhoto[] = [];
  for (let start = 0; start < folders.length; start += 40) {
    const parents = folders
      .slice(start, start + 40)
      .map((folder) => `${quote(folder.id)} in parents`)
      .join(" or ");
    photos.push(
      ...(await listFiles<DrivePhoto>(
        token,
        `(${parents}) and mimeType contains 'image/' and trashed = false`,
        "id, name, mimeType, createdTime, size, thumbnailLink, parents, imageMediaMetadata(time)",
        fetcher,
      )),
    );
  }
  return { root, folders, photos };
}

/** Drive thumbnail links end in "=s220"; ask for the size we need instead. */
export function sizedThumbnail(link: string, width: number) {
  return /=s\d+(-[a-z]+)?$/.test(link)
    ? link.replace(/=s\d+(-[a-z]+)?$/, `=s${width}`)
    : `${link}=s${width}`;
}

/** The picture bytes for one photo, at roughly the requested width. */
export async function fetchPhoto(
  token: string,
  photo: DrivePhoto,
  width: number,
  fetcher: typeof fetch = fetch,
): Promise<Response | null> {
  const headers = { Authorization: `Bearer ${token}` };
  if (photo.thumbnailLink) {
    const response = await fetcher(sizedThumbnail(photo.thumbnailLink, width), {
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) return response;
  }
  // Fresh uploads may not have a thumbnail yet; small originals can be sent as they are.
  if (Number(photo.size ?? Infinity) <= 4_000_000) {
    const response = await fetcher(`${DRIVE_FILES}/${encodeURIComponent(photo.id)}?alt=media`, {
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) return response;
  }
  return null;
}
