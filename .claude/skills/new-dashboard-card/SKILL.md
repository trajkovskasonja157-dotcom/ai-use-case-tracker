---
name: new-dashboard-card
description: Add a new metric card or chart to the manager dashboard (/app/dashboard) of the AI Use-Case Tracker, following the project's business rules, Supabase access rules, DEC-003 visual identity, and testing conventions. Use when adding, changing, or checking a dashboard metric, KPI card, or chart.
---

# Add a dashboard card

Follow these steps in order whenever you add or change a metric on the manager dashboard. The project rules in `CLAUDE.md` always win; read its **Dashboard**, **Business rules**, and **Business Decision Log** sections first.

## 1. Define the metric before writing code

Write the definition down and get the project owner's approval:

| Question | Example answer |
| --- | --- |
| What question does it answer? | How many hours per week does AI save in each department? |
| Which statuses are included? | Only `In use` |
| Which department is used? | The department stored on the use case (DEC-002), never the author's profile |
| What is the unit and rounding? | Hours per week, at most 2 decimals |
| How are results sorted, and how are ties broken? | Largest first; ties by name, A to Z |
| Which categories appear when their value is zero? | All departments from the `departments` table, with 0 h |
| What does the card show when there is no data? | "No use cases are in use yet." |

Business rules that apply to every metric:

- Statuses are exactly `Idea`, `Testing`, `In use`, `Rejected` (use `STATUSES` from `src/lib/useCaseOptions.js`).
- **Hours saved and AI tool usage count only `In use` use cases.** Ideas, tests, and rejected proposals are not confirmed regular use.
- Counts per status include every use case.
- AI tools are exactly the values in `AI_TOOLS` from `src/lib/useCaseOptions.js`. Import `IN_USE` from the same file.
- Never hardcode results, demo numbers, or department names. Everything comes from Supabase.

Add the approved definition to `CLAUDE.md` under **Dashboard**. If it is a new business rule, add a decision to the Business Decision Log.

## 2. Retrieve the data from Supabase

- Read the data in `src/lib/dashboard.js`. Reuse the existing query if it already returns the columns you need. Select only the needed columns, for example:

  ```js
  supabase
    .from('use_cases')
    .select('status, ai_tool, hours_saved_per_week, department_id')
  ```

- Do not filter by `user_id`. RLS returns every use case to managers and only their own to employees, so the database enforces access.
- Load department names with `fetchDepartments()` from `src/lib/departments.js`.
- Do not add tables, views, database functions, or policies for a card. A database change needs a new migration and the owner's approval.
- Return `{ data, error }`. Never throw.

## 3. Calculate in pure functions

- Put every calculation in `src/lib/dashboardMetrics.js` as a pure function: rows in, plain values out. No React, no Supabase, no dates from the clock.
- Convert `hours_saved_per_week` with `Number()`, because Supabase may return `numeric` as text.
- Add hours in hundredths to avoid floating-point errors (0.1 + 0.2), then divide once at the end:

  ```js
  const total = rows.reduce((sum, row) => sum + Math.round(Number(row.hours_saved_per_week) * 100), 0) / 100
  ```

- Filter with the shared `IN_USE` constant, never a retyped string. Do not import `src/lib/useCases.js` in calculations: it loads the Supabase client, which does not run in Node tests.
- Group by the use case's `department_id`, then look up the name. Show an unknown department as "Unknown department" instead of dropping its hours.
- Sorting is deterministic: the value first, then the documented tie-break.

## 4. Keep the dashboard manager-only

- The page lives at `/app/dashboard`, inside `ProtectedRoute` and then `ManagerRoute` in `src/App.jsx`.
- The **Dashboard** link in `src/components/Header.jsx` is rendered only when `isManager` is true.
- Never decide access from data sent by the browser. The role comes from `useAuth()`, and RLS is the real protection.

## 5. Build the card in the DEC-003 visual identity

- Use the shared `DashboardCard` component: a white, rounded card (`rounded-2xl border border-line bg-white shadow-card`) with a heading, a one-line explanation of what is counted, and the content.
- Use only the color tokens in `src/index.css`. Single-series bars use `royal`. Status charts use the DEC-006 status colors through `StatusBadge` or the `status-*` tokens, and nothing else may reuse them.
- Text uses the text colors (`navy`, `slate-600`), never the chart color.
- Draw charts with plain HTML, CSS, or inline SVG in `src/components/charts/`. Do not add a chart library without the owner's approval.
- Icons are blue outline icons from `src/components/icons.jsx`.
- Format numbers with `formatHours` and `pluralize` from `src/lib/format.js`.

## 6. Make it responsive and accessible

- Use one column on mobile and a grid on wider screens. Check 320, 390, 768, and 1366 px wide, and make sure nothing scrolls horizontally.
- Every chart is a `<figure>` with a visible heading, and has a text alternative: a data table, visible or `sr-only`, with the same numbers.
- Label every bar or segment directly with its value. Never use color as the only signal; each color has a text label next to it.
- Keep a contrast ratio of at least 4.5:1 for text, and 3:1 for bars against the card.

## 7. Show loading, empty, and error states

- **Loading:** a skeleton of the same height as the card, inside `role="status"` with an `sr-only` text.
- **Empty:** a short sentence inside the card. "No use cases yet" and "No use cases are in use yet" are different cases; show the right one.
- **Error:** one message for the page with a **Try again** button, using `FormAlert`. Do not show partial or zero results when loading failed.

## 8. Validate the numbers

1. **Unit tests.** Add cases to `src/lib/dashboardMetrics.test.js` and run `npm run test` (Node's built-in test runner, no extra package). Cover:
   - only `In use` counted where the rule says so;
   - decimals such as 0.1 + 0.2 and 2.5;
   - zero rows, zero hours, and a status with no use cases;
   - ties and their order;
   - the department taken from the use case, not the profile.
2. **Compare with the database.** Ask the owner to run read-only queries in the Supabase SQL Editor and compare them with the dashboard:

   ```sql
   select coalesce(sum(hours_saved_per_week), 0) as total_hours
   from public.use_cases where status = 'In use';

   select status, count(*) from public.use_cases group by status order by status;

   select d.name, sum(u.hours_saved_per_week) as hours
   from public.use_cases u join public.departments d on d.id = u.department_id
   where u.status = 'In use' group by d.name order by hours desc, d.name;

   select ai_tool, count(*) as use_cases, sum(hours_saved_per_week) as hours
   from public.use_cases where status = 'In use'
   group by ai_tool order by use_cases desc, hours desc, ai_tool;
   ```

3. **Interface checks.** Test the loading, empty, and error states, and test that an employee is redirected from `/app/dashboard`. Take screenshots at the four widths.
4. Run `npm run lint` and `npm run build`.

## Checklist

- [ ] Definition approved and written in `CLAUDE.md`
- [ ] Data comes from Supabase; nothing is hardcoded
- [ ] Calculation is a pure, tested function
- [ ] Manager-only route and link
- [ ] DEC-003 and DEC-006 colors; no new color values
- [ ] Responsive, labeled, and with a text alternative
- [ ] Loading, empty, and error states
- [ ] Unit tests, SQL comparison, lint, and build pass
