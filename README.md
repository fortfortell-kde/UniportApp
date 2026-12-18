# UNIPORT Portal (frontend-only prototype)

React + Vite. No backend required. Deploys to Vercel as a static site.

## Roles and routes (hash routes)
- Public: `#/` home, `#/login/student`, `#/login/lecturer`, `#/register` (fresher), `#/info` (public information and map)
- Admin login is NOT on the home page: open `#/admin/login` directly.
- After sign-in each role only gets its own menu. Opening a page of another role redirects to the role's dashboard.

## First use (empty by default, no demo data)
1. Open `#/admin/login`. In local mode the first admin sign-in creates the admin account (email + password you choose).
2. Admin: add faculties/departments, courses, session (Sessions), then lecturers (Lecturers) and assign courses.
3. Students register via Fresher Registration and sign in with the generated matric number.

## Data architecture
- `src/db.js` is the only data/auth layer. Components never touch browser storage directly.
- Default adapter: browser `localStorage` (key `uniport_local`). If `VITE_FIREBASE_*` variables are set, the same API uses Firebase instead (see `.env.example`, `firestore.rules`). The Firebase adapter has not been tested.
- Public external information lives separately in `src/publicInfo.js` and is never mixed with app records.

## Limitations (no backend)
- Data is per browser and device. It is not shared between users.
- Local sign-in is NOT secure: passwords are hashed with SHA-256 but stored in the browser, and anyone with browser access can read or edit records. Do not use for real student data.
- Role checks run in the browser only. A real backend (Firebase rules or a server) is needed to enforce them.
- Payments are simulated. Book files are stored in the browser in local mode (size-limited).

## Reset data
Admin: Settings, Reset all local data. Or clear site data in the browser.

## Public information
`src/publicInfo.js` holds sources and review dates. School fees, acceptance fees, calendar and admission details are marked Unavailable because no official current source could be verified. Add them there with a source URL when you have them.

## Run
`npm install`, then `npm run dev`. Build: `npm run build`.
