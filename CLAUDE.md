# AI Use-Case Tracker

Guidance for Claude Code (and human contributors) working in this repository.

## Project description

A web application where employees of a **fictional telecommunications company** register how they use AI in their daily work and estimate the hours it saves them each week. Managers review these use cases and monitor the benefits of AI adoption across the company.

This is a student project for the Brainster AI Implementers Academy.

**Current state:** the technical foundation is ready (Vite, React, Tailwind CSS, ESLint, and an initial homepage). The Supabase database is set up: all three migrations are applied, and the security tests pass. Registration, sign-in, sign-out, and protected routes are implemented. Users can log, view, edit, and delete their own use cases on "My use cases". Managers can review every use case on the Review page and see the analytics dashboard. The application is live on Netlify at https://ai-use-case-tracker-st.netlify.app. The login page shows the demo manager login for evaluators when the demo variables are set. Sections marked _(planned)_ describe the target; update them as the project is built.

## Working with the project owner

- Always communicate with the owner in Macedonian. Keep code, comments, documentation, commit messages, pull requests, and the application interface in English.
- The owner is a beginner in software development. Explain each technical step in simple language **before** implementing it.
- Work in small steps, and do only what the current task asks for.
- Ask before installing dependencies that are not in the technology stack below.
- Commit, push, or open pull requests only when asked.

## Technology stack

| Area | Tool |
| --- | --- |
| Frontend | Vite + React, React Router |
| Language | JavaScript (not TypeScript) |
| Styling | Tailwind CSS |
| Database and authentication | Supabase (PostgreSQL + Supabase Auth) |
| Version control | Git and GitHub |
| Deployment | Netlify |

## User roles and permissions

| Action | Employee | Manager |
| --- | --- | --- |
| Register, log in, log out | Yes | Yes |
| Create use cases | Yes | Yes |
| View use cases | Own only | All |
| Edit and delete own use cases | Yes, in any status (DEC-005) | Yes |
| Edit title, problem, AI tool, department, or hours of others' use cases | No | No |
| Delete others' use cases | No | No |
| View status and manager comments | Own use cases | All use cases |
| Change status, add and edit manager comments | **No** | Yes |
| See the author's name on each use case | Not applicable | Yes |
| Filter by department and status | No | Yes |
| Access the analytics dashboard | No | Yes |

Every new account starts as an employee. Users must never be able to choose or change their own role. Manager roles are assigned manually in Supabase.

## Feature requirements

### Authentication

- The sign-up form asks for full name, department, email, and password. All four are required (DEC-001).
- The sign-up page shows this warning above the form: "This is a public demo. Use fictional information only. Do not enter personal or confidential data." (DEC-010)
- Passwords must have at least 8 characters. The sign-up form and the Supabase Auth setting use the same minimum.
- Unauthenticated users are redirected to the login page, and return to the requested page after signing in. The homepage is public.
- Logged-in users who open the login or sign-up page go to their account.
- The browser remembers the session, so refreshing a page keeps the user logged in.
- **Sign out** ends only the session in the current browser (`signOut({ scope: 'local' })`). Evaluators share the demo manager account, so a global sign-out would end everyone else's session too (DEC-010).
- The role is always read from the user's profile in the database. Hiding pages from employees improves the interface; the database enforces the permissions.
- The sign-up form needs the department list before the user is logged in. Allow read-only access to department IDs and names without logging in. Do not expose any other table or column this way.

### Routes

| Path | Who can open it |
| --- | --- |
| `/` | Everyone |
| `/login`, `/signup` | Visitors who are not logged in |
| `/app` | Logged-in users. "My use cases": the user's own use cases, newest first |
| `/app/new` | Logged-in users. Form for logging a new use case |
| `/app/:id/edit` | Logged-in users. Form for editing one of their own use cases; other IDs show "Use case not found" |
| `/app/review` | Managers only. Review of every use case; employees are redirected to `/app` |
| `/app/dashboard` | Managers only. Analytics dashboard; employees are redirected to `/app` |
| Any other path | Redirects to `/` |

Use `ProtectedRoute` for pages that need a logged-in user, and `ManagerRoute` inside it for manager-only pages.

Manual authentication tests passed on 2026-12-21: employee registration with automatic profile creation, loading all eight departments, sign-in, sign-out, a session that persists after a refresh, protected routes, rejection of an incorrect password, and assigning the manager role in Supabase, which the app then displays.

### Use case form

| Field | Rules |
| --- | --- |
| Title | Required |
| Problem it solves | Required, multiline text |
| AI tool | Required, dropdown: `ChatGPT`, `Claude`, `Copilot`, `Gemini`, `Other` |
| Department | Required, dropdown loaded from the `departments` table |
| Hours saved per week | Required number. Zero and positive decimals are allowed, with no upper limit. Negative, empty, and non-finite values are not allowed (DEC-004) |

The manager comment is optional. Only managers can enter or edit it, so it is not part of the employee's form.

Creating and editing use a dedicated page, `/app/new` and `/app/:id/edit`, not a pop-up window (DEC-007). The form sends only title, problem, AI tool, department, and hours; it never sends the status, the manager comment, or the author. When editing, the status and manager comment are shown read-only. Hours accept a comma or a dot as the decimal mark.

Department selection (DEC-002):

- When creating a use case, preselect the department from the logged-in user's profile. The user can choose a different one.
- When editing a use case, show its previously saved department, not the one from the profile.
- Changing the department of a use case must not change the department in the user's profile.

### Validation

These rules apply to both the sign-up form and the use case form (DEC-001):

- Required text fields must not contain only whitespace.
- Enforce every rule twice: in the user interface, so that users get a clear message, and in the layer that stores the data, so that the rules cannot be bypassed.
- Supabase Auth enforces email and password. The database enforces all other fields, including full name and department at sign-up.

### Use case lists

- Show the newest use cases first.
- The employee's list, "My Use Cases", must display the title, AI tool, hours saved per week, and status of each use case.
- Employees must also be able to see the manager comment on each of their own use cases.
- Employees can edit their own use cases in any status, including `In use`. Editing never changes the status automatically (DEC-005).
- "My use cases" (`/app`) shows only the logged-in user's own use cases, also for managers. Managers review everyone's use cases on the Review page.
- The status and manager comment are read-only on "My use cases".
- Deleting a use case asks for confirmation first.

Manual use case tests passed on 2026-12-21 with the real Supabase database: creating use cases that start as `Idea`, choosing a department other than the profile department, entering decimal hours, editing with changes kept after a refresh, delete confirmation with cancel and delete, and a manager seeing only their own use cases on "My use cases". Two fictional demo use cases were kept in the database.

### Manager review

- Managers see all use cases, each with its author's name.
- Managers can filter by status and by department.
- Managers can set any of the four allowed statuses.
- Managers can add and edit comments.

Implementation (`/app/review`, `ReviewPage`):

- `ManagerRoute` protects the page, and the **Review** link in the header is shown only to managers. The database returns every use case only to managers, so an employee who calls Supabase directly still sees only their own.
- The list shows every use case, newest first, with the author's name, department, AI tool, hours, title, problem, status, and manager comment.
- The department and status filters can be combined. They are sent to Supabase as query filters and kept in the address (for example `?status=Testing`), so they survive a refresh. Unknown values are ignored. **Clear filters** appears only when a filter is active.
- Each card has its own status dropdown, comment field, and **Save review** button (DEC-008). The button is disabled until something changes, and **Cancel** restores the saved values. A save error is shown in the card and keeps the unsaved changes.
- Saving sends only `status` and `manager_comment`. The comment is trimmed, and an empty or whitespace-only comment is saved as no comment (`null`). The Review page never edits or deletes the rest of a use case.
- Managers can also review their own use cases (DEC-008). They edit the title, problem, AI tool, department, and hours on "My use cases".
- Employees see the new status and comment the next time "My use cases" loads.

Manual manager review tests passed on 2026-12-21 with the real Supabase database: the manager saw all 10 demo use cases; status changes and manager comments were saved; employees saw the updated status and comment but could not change them; filtering by status, by department, and by both worked, including empty results; filters were kept after a refresh; and Clear filters restored all 10 records. The demo data contains 5 `In use`, 2 `Testing`, 2 `Idea`, and 1 `Rejected` use case.

### Dashboard (managers only)

All four metrics are mandatory:

1. Total weekly hours saved, counting only `In use` use cases.
2. Number of use cases per status.
3. Weekly hours saved by department, counting only `In use` use cases. Use the department stored on the use case, not the one in the author's profile (DEC-002).
4. Most used AI tools, counting only `In use` use cases. Ideas, rejected proposals, and use cases still in testing do not represent confirmed regular usage.

Implementation (`/app/dashboard`, `DashboardPage`), built with the [`new-dashboard-card` skill](#custom-claude-code-skill):

| Card | Records counted | Rule |
| --- | --- | --- |
| KPI: Hours saved per week | `In use` | Sum of `hours_saved_per_week` |
| KPI: Use cases in use | `In use` | Count, shown as "of N use cases logged" |
| KPI: All use cases | All | Count of every use case |
| KPI: Departments using AI | `In use` | Departments with at least one `In use` use case, "X of 8" |
| Weekly hours saved by department (horizontal bars) | `In use` | Department stored on the use case. All departments are listed, also with 0 h. Sorted by hours, then by name |
| Use cases by status (donut) | All | All four statuses in their fixed order, also with 0, with whole percentages that add up to 100. DEC-006 colors, with a table of names, counts, and shares |
| Most used AI tools (ranked bars) | `In use` | All five tools, also with 0. Ranked by number of use cases, then by hours, then in the fixed tool order. Shows the count and hours for each tool |

- Approved presentation decisions are recorded as DEC-009.
- Data: `src/lib/dashboard.js` reads `status, ai_tool, hours_saved_per_week, department_id` from `use_cases` and the department names, without a user filter. RLS returns every use case only to managers. Nothing is hardcoded.
- Calculations: pure functions in `src/lib/dashboardMetrics.js`. Hours are added in hundredths, so that 0.1 + 0.2 is exactly 0.3. Hours of a use case whose department is missing are shown as "Unknown department" instead of being dropped.
- Allowed values are in `src/lib/useCaseOptions.js` (`AI_TOOLS`, `STATUSES`, `IN_USE`), so that the calculations and their tests do not load the Supabase client.
- Charts are plain HTML, CSS, and SVG in `src/components/charts/`, without a chart library. Every chart has a table with the same numbers for screen readers.
- States: a skeleton while loading; "No use cases yet." or "No use cases are in use yet." inside the cards; one error message with **Try again** if any request fails, and no partial numbers.
- Tests: `src/lib/dashboardMetrics.test.js`, run with `npm run test`.
- Limit: Supabase returns at most 1,000 rows per request by default. That is enough for this project; a larger company would need database-side totals.

To check the numbers against the database, run the read-only queries in the skill's step 8 in the Supabase SQL Editor.

Manual dashboard tests passed on 2026-12-21 with the real Supabase database: all KPI values and charts matched the demo data (24.5 weekly hours saved; B2B Sales 9 h, Marketing 6 h, Customer Support 5 h, IT 4.5 h; 5 `In use`, 2 `Testing`, 2 `Idea`, 1 `Rejected`); the numbers recalculated correctly after status changes, and the demo data was then restored to 24.5 hours; employees could not open the dashboard; and the layout worked on desktop and mobile.

### Footer

- Include a link to the GitHub repository.

### Visual design

The approved visual identity (DEC-003) applies to every application screen:

- **Style:** modern corporate AI platform for a telecommunications company.
- **Colors:** navy text, royal blue as the primary color, white and light blue backgrounds, subtle violet and cyan accents. Use the design tokens in `src/index.css` instead of new color values.
- **Illustration:** 3D infinity symbol with telecommunications imagery, stored at `public/hero-infinity.png`. Keep its proportions and keep the symbol fully visible.
- **Components:** rounded cards with subtle shadows and blue outline icons. Reuse the components in `src/components/`.
- **Layout:** responsive, without horizontal scrolling, and with accessible color contrast.
- **Status colors (DEC-006):** each status has its own badge color, defined as tokens in `src/index.css` and shown by `StatusBadge`: `Idea` slate blue, `Testing` amber, `In use` green, `Rejected` red. Each badge also shows the status name, so color is never the only signal.

The header shows **Sign in** and **Create account** for visitors. For logged-in users it shows a **My use cases** link, **Review** and **Dashboard** links for managers only, the user's name and role (on wider screens), and **Sign out**. The hero shows **Sign in**, or **Go to my use cases** for logged-in users. Never show non-functional buttons.

Before implementing a new screen or a significant visual change, present the proposed layout and design to the project owner for review.

## Business rules

- Allowed status values, spelled exactly like this: `Idea`, `Testing`, `In use`, `Rejected`.
- A new use case always starts as `Idea`.
- **Only use cases with status `In use` count toward weekly hours saved (total and by department) and the most used AI tools.** The number of use cases per status counts all of them.
- The application interface, code, and comments are in English.
- Use only fictional sample data: no real people, companies, or email addresses.

## Business Decision Log

Decisions approved by the project owner. Do not change them without the owner's approval. The detailed rules are in the linked sections.

| Decision ID | Decision name | Approved decision | Status |
| --- | --- | --- | --- |
| DEC-001 | Mandatory fields | All sign-up and use case form fields are required; only the manager comment is optional. Hours saved must be zero or greater. Whitespace-only text is rejected. Rules are enforced in the interface and in the database or authentication layer. See [Authentication](#authentication), [Use case form](#use-case-form), and [Validation](#validation). | Approved |
| DEC-002 | Department selection | A new use case starts with the department from the user's profile, and the user can change it without affecting the profile. Dashboard calculations use the department stored on the use case. See [Use case form](#use-case-form) and [Dashboard](#dashboard-managers-only). | Approved |
| DEC-003 | Visual Design and UI Identity | The application follows a modern corporate AI visual identity combining navy blue, royal blue, white, light blue, and subtle violet accents, a 3D infinity illustration with telecommunications imagery, professional outline icons, rounded cards, and subtle shadows. It applies consistently to all screens. See [Visual design](#visual-design). | Approved |
| DEC-004 | Weekly hours validation | Hours saved per week must be zero or greater, and decimals are allowed. There is no upper limit. Negative, empty, and non-finite values are rejected. See [Use case form](#use-case-form). | Approved |
| DEC-005 | Editing approved use cases | Employees can edit their own use cases in any status, including `In use`, and editing does not change the status. Only managers can change the status and manager comment. See [Use case lists](#use-case-lists) and [Database permissions](#database-permissions). | Approved |
| DEC-006 | Status colors | The four statuses use distinct badge colors as an extension of DEC-003: `Idea` slate blue, `Testing` amber, `In use` green, `Rejected` red. See [Visual design](#visual-design). | Approved |
| DEC-007 | Use case form page | Creating and editing a use case use a dedicated page (`/app/new`, `/app/:id/edit`) instead of a pop-up window. See [Routes](#routes) and [Use case form](#use-case-form). | Approved |
| DEC-008 | Manager review page | Managers review use cases on a dedicated page (`/app/review`). Each card is saved with its own **Save review** button, never automatically. Managers can also review their own use cases. Only the status and manager comment are changed there. See [Manager review](#manager-review). | Approved |
| DEC-009 | Dashboard presentation | The dashboard shows four KPI cards (hours saved per week, use cases in use, all use cases, departments using AI), lists all eight departments and all five AI tools even with zero, and ranks AI tools by number of `In use` use cases. Calculations are tested with `npm run test`. See [Dashboard](#dashboard-managers-only). | Approved |
| DEC-010 | Demo manager login | The login page shows the demo manager login from environment variables, never from the code. A button fills in the form without signing in. Sign out ends only the current browser's session. The sign-up page warns that this is a public demo. See [Demo manager account](#demo-manager-account). | Approved |

## Database tables

| Table | Purpose |
| --- | --- |
| `departments` | List of company departments |
| `profiles` | One row per user, linked to the Supabase Auth user |
| `use_cases` | Registered AI use cases |

Use the exact column names and data types below. "Required" means that the database rejects empty values and, for text, values containing only whitespace. The migrations in `supabase/migrations/` are the source of truth and must match this section.

### `departments` columns

| Column | Type | Rules |
| --- | --- | --- |
| `id` | `uuid` | Primary key |
| `name` | `text` | One of the names listed under [Departments](#departments) |

### `profiles` columns

| Column | Type | Rules |
| --- | --- | --- |
| `id` | `uuid` | Primary key, references `auth.users` |
| `full_name` | `text` | Required |
| `department_id` | `uuid` | Required, references `departments` |
| `role` | `text` | `employee` or `manager`, default `employee` |
| `created_at` | `timestamptz` | Default `now()` |

### `use_cases` columns

| Column | Type | Rules |
| --- | --- | --- |
| `id` | `uuid` | Primary key |
| `user_id` | `uuid` | References `profiles`; the author of the use case |
| `title` | `text` | Required |
| `problem` | `text` | Required |
| `ai_tool` | `text` | Required, one of the values listed under [Use case form](#use-case-form) |
| `department_id` | `uuid` | Required, references `departments`; independent of the author's profile department |
| `hours_saved_per_week` | `numeric` | Required, finite, zero or greater, no upper limit |
| `status` | `text` | One of the four allowed statuses, default `Idea` |
| `manager_comment` | `text` | Optional |
| `created_at` | `timestamptz` | Default `now()` |
| `updated_at` | `timestamptz` | Updated automatically by the database on every change |

### Departments

The `departments` table contains exactly these fictional company departments:

- B2B Sales
- B2C Sales
- Marketing
- Finance
- Human Resources
- IT
- Customer Support
- Legal

### Sample data

Provide at least 10 fictional use cases across at least 3 departments. Include all four statuses so that every dashboard metric can be checked.

## Folder structure

Items marked _(planned)_ do not exist yet. Create them when they are first needed.

```text
ai-use-case-tracker/
├── .claude/
│   └── skills/           # Custom Claude Code skills, such as new-dashboard-card
├── public/               # Static files, such as the favicon and images
│   └── _redirects        # Netlify rule that makes page links work
├── src/
│   ├── components/       # Reusable interface pieces (buttons, forms, tables)
│   ├── context/          # Shared state, such as the logged-in user
│   ├── lib/              # Supabase client and helper functions
│   ├── pages/            # One component per screen
│   ├── App.jsx           # Root component and routes
│   ├── index.css         # Tailwind entry point
│   └── main.jsx          # Application entry point
├── supabase/
│   ├── migrations/       # SQL files that build the database, in order
│   ├── tests/            # Database security tests, not migrations
│   └── seed.sql          # (planned) Fictional sample data
├── .env                  # Local settings, NEVER committed
├── .env.example          # Template listing the required variables
├── CLAUDE.md
├── eslint.config.js      # Lint rules
├── index.html
├── package.json          # Dependencies and npm scripts
├── package-lock.json     # Exact dependency versions, always committed
├── README.md
└── vite.config.js        # Vite, React, and Tailwind CSS plugins
```

## Development commands

Requires Node.js (LTS version), which includes npm. Run `npm install` once before using the other commands.

| Command | What it does |
| --- | --- |
| `npm install` | Installs the project's dependencies |
| `npm run dev` | Starts the app locally |
| `npm run build` | Creates the production version in `dist/` |
| `npm run preview` | Previews the production version locally |
| `npm run lint` | Checks the code for common mistakes |
| `npm run test` | Runs the calculation tests with Node's built-in test runner |

Run the lint, test, and build checks after code changes.

### Local environment: Windows PowerShell

- Node.js and npm are installed on the owner's computer.
- The PowerShell execution policy blocks `npm.ps1`. In Windows PowerShell, use `npm.cmd` and `npx.cmd` instead of `npm` and `npx`, for example `npm.cmd run dev`.
- Do not change the Windows execution policy.
- Keep the standard `npm` commands for Netlify, `package.json` scripts, and other compatible environments.

## Deployment

**Live URL:** https://ai-use-case-tracker-st.netlify.app

- Deployed on Netlify, connected to the GitHub repository. Every merge into `main` deploys automatically.
- Netlify settings: build command `npm run build`, publish directory `dist`.
- Add the frontend environment variables listed under [Secrets](#secrets) in Netlify, including the two demo variables. After changing a variable, trigger a new deploy, because the values are built into the site. Never store secret or `service_role` keys there.
- `public/_redirects` must contain this exact line, so that opening or refreshing any page works:

  ```text
  /* /index.html 200
  ```

- In Supabase, set the Site URL to the Netlify URL.
- Checked on 2026-12-21: the live site opens over HTTPS, HTTP redirects to HTTPS, and opening any page directly (for example `/app/review`) works. The published JavaScript contains only the Supabase publishable key.
- In Supabase, disable email confirmation. This is acceptable only because this is an academic project.

### Supabase settings

Configured manually in the Supabase dashboard:

- **Authentication → Sign In / Providers:** email sign-in and new sign-ups enabled, email confirmation disabled.
- **Minimum password length:** 8 characters.
- **Authentication → URL Configuration:** Site URL `https://ai-use-case-tracker-st.netlify.app` for the live site; use `http://localhost:5173` only while developing locally.
- **Manager role:** register the account through the app, then set `role` to `manager` in the `profiles` table. Accounts created directly in the dashboard are rejected, because they have no name or department.

### Demo manager account

- Display the credentials of a dedicated demo manager account on the login page, so that evaluators can log in.
- These credentials are public, and are the only exception to the rule against publishing credentials. Use a fictional identity and a password that is not used anywhere else.
- Anyone can use this account to view all use cases and change statuses and comments, so the database must contain only fictional data.

Implementation (DEC-010):

- The credentials come from `VITE_DEMO_MANAGER_EMAIL` and `VITE_DEMO_MANAGER_PASSWORD` (`src/lib/demo.js`), set in `.env` and in Netlify. **Never write them in the code, the documentation, or Git.** Without both values, the card is not shown.
- The **Demo manager access** card (`DemoLoginCard`) sits below the sign-in form and shows the email and password. **Use demo manager login** fills in the form and moves the focus to **Sign in**; it never signs in by itself.
- The demo account is an existing fictional manager account. The project owner manages its password and the variables.

Risks of public manager access, and how they are handled:

| Risk | Handling |
| --- | --- |
| Every profile (full name, department, role) is visible. Email addresses are not, because they are not in `profiles` | Only fictional accounts; the sign-up warning |
| Statuses and comments of every use case can be changed, which changes the dashboard | Check and restore the demo data before grading |
| Own use cases can be created and deleted | Check before grading |
| The password or email of the demo account can be changed through the Supabase Auth API | Check before grading and reset the password if needed. Full protection would need a database change, which requires the owner's approval |
| One user signing out would sign out the others | Local sign-out |
| Roles, other users' use case details, and other users' use cases cannot be changed or deleted | Already enforced by the database |

Manual demo login tests passed on 2026-12-21 with the real Supabase database and the fictional demo manager account: the Demo manager access card was displayed correctly, the button filled in the login form, the manager could sign in and open Review and Dashboard, the dashboard showed 24.5 weekly hours saved, and the sign-up warning was displayed correctly. Local sign-out was confirmed by automated browser tests.

## Security rules

### Database permissions

- Enable Row Level Security (RLS) on **every** table, in the same migration that creates it.
- Enforce every permission in the database. Hiding a button in React improves the interface but is not security.
- RLS policies decide which **rows** a user can access, not which **columns**. Employees can update their own use cases, so `status` and `manager_comment` need separate protection. The assignment requires a database trigger or database function for this. Apply it to inserts as well as updates.
- Protect the `role` column in `profiles` in the database as well. Never take a role from sign-up data sent by the browser.
- Approved approach: RLS decides which rows a user can access, and triggers with supporting functions protect the columns. Explain the options to the project owner in simple language before changing this approach.
- Keep privileged (`SECURITY DEFINER`) functions in the `private` schema, with `search_path = ''` and only the execute permissions they need. Never expose this schema through the Supabase API.
- Test each policy as an employee and as a manager, including actions that should be refused.

### Secrets

- Never commit `.env`. Make sure it stays listed in `.gitignore`. Commit `.env.example` with variable names and empty values.
- Frontend variables (these names are required by the assignment):
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - `VITE_DEMO_MANAGER_EMAIL` and `VITE_DEMO_MANAGER_PASSWORD` (optional): the public demo manager login. They are public by design, but are still kept out of Git so that they can be changed without a code change.
- Every variable starting with `VITE_` is included in the public website. Use only the Supabase public client key in `VITE_SUPABASE_ANON_KEY`. Supabase may label it "publishable" or "anon". It is designed to be public and relies on RLS for protection.
- **Never** use a Supabase secret or `service_role` key in frontend code, a `VITE_` variable, Netlify, or Git. These keys bypass RLS.
- If a secret is ever committed, replace it in Supabase immediately. Deleting it from the code is not enough, because it stays in the Git history.

### Migrations

- Store every database change as a SQL file in `supabase/migrations/`, named `YYYYMMDDHHMMSS_short_description.sql`.
- Once a migration has been applied to the shared database, do not edit it. Add a new one instead.
- Migrations are applied manually, in filename order, in the Supabase SQL Editor.

Applied migrations:

| Order | File | Purpose |
| --- | --- | --- |
| 1 | `20261220180000_create_tables.sql` | Tables, relationships, validation rules, and RLS enabled |
| 2 | `20261220180100_add_security.sql` | Permissions, RLS policies, protective triggers, and automatic employee profiles |
| 3 | `20261220180200_add_departments.sql` | The eight approved departments |

### Security tests

- `supabase/tests/security_tests.sql` tests the permissions of visitors, employees, and managers, the sign-up trigger, the protected fields, and the validation rules.
- Run the whole file in the Supabase SQL Editor with the `postgres` role. It runs in a transaction that ends with `ROLLBACK`, so no test data remains.
- The first result row is the summary, and failed tests are listed next.
- Run it again after every database change, and add tests for new rules.
- Last result: 73 of 73 tests passed on 2026-12-20, after all three migrations were applied.
- Sign-up is tested directly in the database. Sign-up through Supabase Auth was confirmed manually in the authentication phase.

## Git workflow

`main` must always be deployable. Do not commit directly to it.

1. Update main: `git switch main`, then `git pull`.
2. Create a branch for one feature: `git switch -c feature/short-name`.
3. Make small commits with clear messages, for example `Add login form`.
4. Before pushing, check that no secrets are included and that `npm run lint` and `npm run build` succeed.
5. Push the branch: `git push -u origin feature/short-name`.
6. Open a pull request on GitHub, review it, and merge it into `main`.
7. Delete the merged branch.

Branch prefixes: `feature/` for features, `fix/` for bug fixes, `docs/` for documentation, `chore/` for setup and maintenance.

## Checks before submission

Perform all final acceptance tests on the live Netlify site, in a private or incognito browser window, with both an employee account and a manager account.

### Site and authentication

- [ ] The live Netlify URL opens over HTTPS without errors.
- [ ] Registration, login, and logout work correctly.
- [ ] Unauthenticated users are redirected to the login page.
- [ ] Opening or refreshing any application page does not return a 404 error.
- [ ] The footer link opens the correct GitHub repository.

### Employee

- [ ] A new use case appears in the employee's list with status `Idea`.
- [ ] Sign-up and use case forms reject empty required fields and whitespace-only text, and the use case form rejects negative hours.
- [ ] A new use case preselects the department from the user's profile. Changing it does not change the profile, and editing shows the saved department.
- [ ] Employees can edit and delete their own use cases.
- [ ] Employees can see statuses and comments updated by a manager.

### Manager

- [ ] The demo manager credentials on the login page work, and the demo manager can see all use cases.
- [ ] Managers can filter by department and by status.
- [ ] Managers can change the status and add or edit comments.
- [ ] All four dashboard metrics match the database records.

### Security

- [ ] Employees cannot view, edit, or delete other employees' use cases.
- [ ] Employees cannot change the status, the manager comment, or their own role, even with requests sent directly to Supabase instead of through the interface.
- [ ] No secret keys are in the code, the Git history, or Netlify.

### Submission

- [ ] The custom Claude Code skill has been used and is in the GitHub repository.
- [ ] The Supabase project is active and will remain active during grading. Supabase can pause inactive free projects, so check it regularly until grading is finished.

## Custom Claude Code skill

At least one custom skill must be:

1. Created at `.claude/skills/<skill-name>/SKILL.md`.
2. Used at least once during development.
3. Committed to the GitHub repository.

| Name | `new-dashboard-card` |
| --- | --- |
| File | `.claude/skills/new-dashboard-card/SKILL.md` |
| Purpose | Step-by-step guide for adding or changing a manager dashboard metric: metric definition and business rules, Supabase data retrieval, calculations in pure functions, manager-only access, DEC-003 and DEC-006 design, responsive and accessible charts, loading, empty, and error states, and validation with tests and read-only SQL queries |
| How to use it | Claude Code loads it when a task matches its description, or run it with `/new-dashboard-card` |
| Used | 2026-12-21, on `feature/dashboard`, to build all dashboard cards. Each step was followed: definitions approved first, data in `dashboard.js`, pure tested calculations in `dashboardMetrics.js`, `ManagerRoute` and a manager-only link, shared `DashboardCard` and `KpiCard` components, chart tables for screen readers, all three states, and the checks (18 unit tests, browser tests with demo-shaped data, screenshots at 320, 390, 768, and 1366 px, lint, and build) |
