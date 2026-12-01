# Impact Compass Workspace

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/50adff78-7350-4819-999f-e1258ac663f3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Data from the master spreadsheet

When these environment variables are set, the dashboard reads its figures from the
Google Sheets master file instead of the database. Reads are cached for 5 minutes.

| Variable | Value |
| --- | --- |
| `GOOGLE_SHEET_ID` | The spreadsheet link or its ID |
| `GOOGLE_CLIENT_EMAIL` | `client_email` from the service account JSON key |
| `GOOGLE_PRIVATE_KEY` | `private_key` from the same JSON key |

Share the spreadsheet with the service account email as Viewer. The file needs two sheets
with the headers from the template:

- **Program**: Nama Program, Pilar, Mitra Pelaksana, Provinsi, Kota/Kabupaten,
  Target Penerima Manfaat, Status (Berjalan, Selesai, Ditunda), Keterangan Singkat
- **Laporan Bulanan**: Tahun, Bulan, Nama Program, Penerima Manfaat Baru, Jumlah Layanan, Catatan

Every row counts as checked; there is no review status. Beneficiaries reached so far are
the running total of Penerima Manfaat Baru. Rows that cannot be read are skipped and listed
at the top of the dashboard.

## News about UPZDK Permata Bank Syariah

The "Berita & Media" page searches Google News and Bing News on the server and keeps only articles about
UPZDK Permata Bank Syariah (Permata together with zakat or social-program words). Results
are reused for 30 minutes and the page refreshes itself every 15 minutes. Nothing is made
up: when the news feeds cannot be reached, the last good search or an empty state is shown.
Set `NEWS_QUERIES` (phrases separated by `|`) to change the search phrases.
Article pictures come from Bing News, or from the publisher page's `og:image` when the
article only came through Google News; when no picture is found a plain icon is shown.

## Documentation photos from Google Drive

In spreadsheet mode the "Dokumentasi" page shows photos from the Google Drive folder
"Dokumentasi Dashboard ULZ". It holds one subfolder per program, named exactly like the
program in the spreadsheet; the admin just drops photos into it. Share the folder with the
service account email (Viewer) and enable the Google Drive API in the same Google Cloud
project. The folder is found by name; set `GOOGLE_DRIVE_FOLDER_ID` to point at another one.
Photos are served through `/api/foto/<id>`, which only returns pictures listed in that folder.
