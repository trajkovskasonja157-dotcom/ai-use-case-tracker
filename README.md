# AI Use-Case Tracker

A web application where employees of a **fictional telecommunications company** register how they use AI in their daily work and estimate the hours it saves them each week. Managers review these use cases and monitor the benefits of AI adoption across the company.

**Live application:** https://ai-use-case-tracker-st.netlify.app

Student project for the **Brainster AI Implementers Academy**. All people, departments, and data in the application are fictional.

## Business purpose

Companies adopt AI tools quickly, but rarely know where they help and how much time they save. The tracker gives the company one place to:

- collect real examples of AI use from every department;
- review each idea and decide whether it moves to testing, regular use, or is rejected;
- measure confirmed benefits: weekly hours saved, by department and by AI tool.

Only use cases with the status **In use** count toward hours saved and AI tool usage, so the dashboard shows confirmed regular use, not plans.

## Features

- **Accounts:** sign up with full name, department, email, and password (at least 8 characters); sign in and sign out. The session survives a page refresh.
- **My use cases:** log, view, edit, and delete your own use cases. Each use case has a title, the problem it solves, the AI tool (ChatGPT, Claude, Copilot, Gemini, or Other), the department, and the hours saved per week. The status and manager comment are visible but read-only.
- **Manager review:** see every use case with its author's name, filter by department and status (also combined), change the status (Idea, Testing, In use, Rejected), and add or edit a comment.
- **Dashboard:** total weekly hours saved, use cases per status, weekly hours saved by department, and the most used AI tools.
- **Validation:** required fields, no whitespace-only text, and hours that are zero or a positive number. Every rule is enforced in the interface and again in the database.
- **Responsive design:** works on phones, tablets, and desktops.

## User roles

| Action | Employee | Manager |
| --- | --- | --- |
| Sign up, sign in, sign out | Yes | Yes |
| Log, edit, and delete own use cases | Yes | Yes |
| View use cases | Own only | All |
| See status and manager comments | Own use cases | All use cases |
| Change status and manager comments | No | Yes |
| Filter by department and status | No | Yes |
| Analytics dashboard | No | Yes |

Every new account is an employee. Users can never choose their own role; the manager role is assigned in Supabase.

## Technology stack

| Area | Tool |
| --- | --- |
| Frontend | Vite, React, React Router |
| Language | JavaScript |
| Styling | Tailwind CSS |
| Database and authentication | Supabase (PostgreSQL and Supabase Auth) |
| Hosting | Netlify |
| Version control | Git and GitHub |

## Demo access for evaluators

The login page shows a **Demo manager access** card with the email and password of a fictional demo manager account. **Use demo manager login** fills in the form; then press **Sign in**. The credentials come from environment variables and are not stored in the code or in this repository.

Anyone can use the demo manager account, so the application contains only fictional data, and the sign-up page asks users to enter fictional information only.

## Security

- **Row Level Security** is enabled on every table. The database decides which rows each user can read or change.
- **Database triggers** protect individual columns: only managers can change a status or manager comment, a new use case always starts as `Idea`, and nobody can change their own role.
- The browser uses only the Supabase **publishable (anon) key**, which is designed to be public. Secret and `service_role` keys are never used in the application, Netlify, or Git.
- `.env` is excluded from Git. `.env.example` lists the variable names without values.
- **Sign out** ends only the session in the current browser, so people sharing the demo account do not sign each other out.
- `supabase/tests/security_tests.sql` tests the permissions of visitors, employees, and managers.

## Run the project locally

Requirements: [Node.js](https://nodejs.org/) (LTS version, includes npm) and a Supabase project (see [Supabase setup](#supabase-setup)).

1. Clone the repository and install the dependencies:

   ```bash
   git clone https://github.com/trajkovskasonja157-dotcom/ai-use-case-tracker.git
   cd ai-use-case-tracker
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in the values from your Supabase project (**Project Settings → API**):

   ```text
   VITE_SUPABASE_URL=
   VITE_SUPABASE_ANON_KEY=
   VITE_DEMO_MANAGER_EMAIL=
   VITE_DEMO_MANAGER_PASSWORD=
   ```

   | Variable | Value |
   | --- | --- |
   | `VITE_SUPABASE_URL` | The project URL |
   | `VITE_SUPABASE_ANON_KEY` | The **publishable** or **anon** key. Never a secret or `service_role` key |
   | `VITE_DEMO_MANAGER_EMAIL` | Optional. Email of the fictional demo manager account shown on the login page |
   | `VITE_DEMO_MANAGER_PASSWORD` | Optional. Its password: public by design, so never one used anywhere else |

3. Start the application and open the address it prints (usually http://localhost:5173):

   ```bash
   npm run dev
   ```

On Windows PowerShell, if `npm` is blocked by the execution policy, use `npm.cmd` instead, for example `npm.cmd run dev`.

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app locally |
| `npm run build` | Creates the production version in `dist/` |
| `npm run preview` | Previews the production version |
| `npm run lint` | Checks the code for common mistakes |
| `npm run test` | Runs the dashboard calculation tests |

## Supabase setup

1. Create a Supabase project.
2. In the **SQL Editor**, run the migrations in `supabase/migrations/` one by one, in filename order:
   1. `20261220180000_create_tables.sql`: tables, validation rules, and Row Level Security
   2. `20261220180100_add_security.sql`: permissions, policies, protective triggers, and automatic employee profiles
   3. `20261220180200_add_departments.sql`: the eight departments
3. Optional: run `supabase/tests/security_tests.sql`. It runs inside a transaction that is rolled back, so it leaves no data. The first result row is the summary.
4. In **Authentication → Sign In / Providers**, enable email sign-in and new sign-ups, and disable email confirmation (acceptable only for this academic project).
5. Set the **minimum password length** to 8 characters.
6. In **Authentication → URL Configuration**, set the **Site URL** to `http://localhost:5173` for local development, or to the Netlify URL for the live site.
7. **Create a manager:** sign up through the application, then in the **Table Editor** change that user's `role` in the `profiles` table from `employee` to `manager`. Accounts created directly in the Supabase dashboard are rejected, because they have no name or department.

## Deployment on Netlify

The live site deploys automatically from the `main` branch.

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Environment variables | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_DEMO_MANAGER_EMAIL`, `VITE_DEMO_MANAGER_PASSWORD` |

After changing an environment variable in Netlify, trigger a new deploy, because the values are built into the site.

`public/_redirects` contains `/* /index.html 200`, so that opening or refreshing any page of the application works.

## Custom Claude Code skill

The project includes a custom [Claude Code](https://claude.com/claude-code) skill:

| | |
| --- | --- |
| Name | `new-dashboard-card` |
| File | [`.claude/skills/new-dashboard-card/SKILL.md`](.claude/skills/new-dashboard-card/SKILL.md) |
| Purpose | Step-by-step guide for adding or changing a dashboard metric: the business rules, Supabase data retrieval, tested calculations, manager-only access, the visual identity, accessible charts, loading, empty, and error states, and checking the numbers against the database |
| How to use it | Claude Code loads it automatically for dashboard tasks, or run `/new-dashboard-card` |
| Where it was used | Building the manager dashboard |

## Project structure

```text
.claude/skills/      Custom Claude Code skill
public/              Static files and the Netlify redirect rule
src/components/      Reusable interface pieces and charts
src/context/         Signed-in user and role
src/lib/             Supabase client, data access, validation, and calculations
src/pages/           One component per screen
supabase/migrations/ SQL files that build the database
supabase/tests/      Database security tests
CLAUDE.md            Project rules and approved decisions
```

## Development workflow

Each feature is built on its own branch (`feature/…`, `fix/…`, `docs/…`, `chore/…`) and merged into `main` through a GitHub pull request, so that `main` is always deployable.
