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

Share the spreadsheet with the service account email as Viewer. The file needs the tabs
Program, Mitra, Laporan Bulanan and Indikator with the headers from the template; rows
that cannot be read are skipped and listed at the top of the dashboard.
