# Components

Three areas share this component tree: **manage** (staff/admin panel), **professional**
(professional dashboard), **public** (main website). Everything here is organized so a
component has exactly one home — never recreate a component under a second name/folder.
That's what caused `app-layout/AppSidebar.jsx` and `admin/layout/AppSidebar.jsx` to both
exist; the second one is gone now.

## Folders

```
ui/            shadcn primitives only. Never hand-edit business logic in here.
layout/
  dashboard/    shell for manage + professional (sidebar + header). Used by both.
  site/         shell for the public website (header + footer, no sidebar).
shared/        cross-area composites built on top of ui/. Table, PageHeader,
               EmptyState, LoadingState, SearchInput, ConfirmDialog, StatCard.
ThemeToggle.jsx  light/dark toggle, top-level since it's used by both dashboard
                 and (eventually) site headers.
auth/          login/otp/reset forms — feature-specific, auth flow only.
provider/      context providers (ThemeProvider).
users/         feature-specific components for the manage/users pages.
employees/     feature-specific components for the manage/employees pages.
```

Add new feature-specific folders (`employees/`, `professionals/`, `reviews/`, `roles/`, …)
next to `users/` as those admin sections get built — one folder per feature, named after
the route it belongs to.

## Rules

- **`ui/`** — pure shadcn output. To add a primitive: `npx shadcn add <name>` (respects
  `components.json`: style `radix-nova`, JS not TSX, aliases already configured). Don't
  rename or restructure files in here so future `shadcn add`/`diff` runs stay clean.
- **`shared/`** — reusable across all three areas. Must not import from `layout/`, `auth/`,
  or any feature folder. If a component only makes sense for one area or one feature, it
  doesn't belong here.
- **`layout/dashboard/`** — `DashboardShell` takes an `area` prop (`AREAS.MANAGE` |
  `AREAS.PROFESSIONAL`, from `layout/dashboard/areas.js` — use the constant, not a raw string,
  so a typo shows up as `undefined` instead of a silently empty sidebar) and looks up the
  right nav config from `src/data/navigation/`. Add a new dashboard area by adding a value to
  `AREAS`, a nav config file, and one line in `DashboardSidebar`/`DashboardHeader`'s
  `NAVIGATION_BY_AREA` map — don't fork the shell.
- **`layout/site/`** — only the public website imports these. Don't reach into
  `layout/dashboard/` from public pages or vice versa; that's the conflict boundary between
  the three areas.
- One component per file, PascalCase filenames. Multi-file components get their own folder
  with an `index.js` barrel (see `shared/Table/`, `shared/EmptyState/`).

## Navigation

`src/data/navigation/` has one file per area — `manage.navigation.js`, `professional.navigation.js`,
`site.navigation.js` — each exporting a plain array/config consumed by that area's shell.
Add new sections/links there, not inside the sidebar/header components themselves. Other
static/seed-like data (not fetched from the DB) goes under `src/data/` the same way, next
to `navigation/`.

## Page layout

Most `manage`/`professional` pages follow the same shape: title+action row on top, content
boxed in a card below. Use `shared/PageSection` for this instead of hand-assembling
`PageHeader` + `Card` each time:

```jsx
<PageSection title="Employees" description="Manage office staff accounts" action={<Button>Add Employee</Button>}>
  <EmployeesTable data={rows} />
</PageSection>
```

Use bare `PageHeader` (no card) only when a page's content isn't a single boxed block —
e.g. the dashboard, which has its own stat-card grid plus a separately-headed "Recent Users"
card.

## Form-in-a-dialog

For "Add X" flows that should open in a modal instead of navigating to a page, use
`shared/FormDialog` instead of hand-wiring `Dialog` + open-state each time. It owns the open
state and hands your form a `close` function via a render-prop — call it from the form's
`onSuccess` so the dialog closes itself once the submit actually succeeds:

```jsx
<FormDialog
  trigger={<Button><Plus className="h-4 w-4" />Add Employee</Button>}
  title="Add Employee"
  description="Create a new office staff account."
>
  {(close) => <CreateEmployeeForm employees={employees} onSuccess={close} />}
</FormDialog>
```

See `employees/AddEmployeeDialog.jsx` for the full example, including the form-side
`useActionState` + `useEffect` pattern that fires a toast and calls `onSuccess` when the
server action succeeds.

## Data tables

`shared/Table/DataTable` is the standard list-page table: sorting, column filtering,
pagination, and column visibility are already wired up.

```jsx
<DataTable
  columns={columns}
  data={rows}
  searchKey="name"          // enables the toolbar search box, filters this column
  searchPlaceholder="Search users..."
  actions={<Button>New</Button>}  // rendered top-right of the toolbar
/>
```

Use `DataTableColumnHeader` in a column's `header` for sortable columns:

```js
{ accessorKey: "name", header: ({ column }) => <DataTableColumnHeader column={column} title="Name" /> }
```

**Column defs with functions must live in a Client Component, not the page.** List pages
(`manage/users/page.jsx`, etc.) are async Server Components that fetch data — if they build
a `columns` array containing render functions and pass it as a prop into `DataTable`, Next
throws "Functions cannot be passed directly to Client Components." Instead, put the table in
its own `"use client"` file next to the page (see `manage/users/UsersTable.jsx`): the page
fetches `data` (plain, serializable) and renders `<UsersTable data={data} />`; `UsersTable`
owns the `columns` array and renders `<DataTable columns={columns} data={data} />` itself.

### Faceted filters (Role, Status, …)

`shared/Table/DataTableFacetedFilter` is the "is one of" dropdown filter used next to search.
`DataTable`'s `filters` prop accepts either a plain node or, when a filter needs the `table`
instance (faceted filters always do, via `table.getColumn(...)`), a function `(table) => node`:

```jsx
<DataTable
  columns={columns}
  data={rows}
  searchKey="name"
  filters={(table) => (
    <DataTableFacetedFilter column={table.getColumn("status")} title="Status" options={statusOptions} />
  )}
/>
```

The target column needs `filterFn: "arrIncludesSome"` in its column def for multi-select
matching (see `manage/users/columns.jsx`).

### Row selection + bulk actions

Pass `enableSelection` to get a checkbox column, and `bulkActions` (an array of
`{ value, label, description?, variant? }`) to get an "Actions" dropdown in the toolbar once
at least one row is checked. Picking an item opens a `ConfirmDialog` (title/description come
from that action's entry) before calling `onBulkAction(value, selectedRowsOriginal)`:

```jsx
const BULK_ACTIONS = [
  { value: "ACTIVATE", label: "Activate", variant: "default" },
  { value: "DEACTIVATE", label: "Deactivate", variant: "destructive",
    description: "They will no longer be able to sign in. You can reactivate them later." },
];

<DataTable
  columns={columns}
  data={rows}
  enableSelection
  bulkItemLabel="user"
  bulkActions={BULK_ACTIONS}
  onBulkAction={(action, rows) => updateUsersActiveAction(rows.map((r) => r.id), action === "ACTIVATE")}
/>
```

`onBulkAction`'s second argument is the selected rows' `row.original` objects — map to
whatever id your action needs (see `EmployeesTable.jsx`, which maps to `row.userId` rather
than the Employee's own `id`).

Use `getRowCanSelect={(row) => boolean}` to disable the checkbox on specific rows instead of
removing them from the table — e.g. `UsersTable.jsx` disables selection for rows that belong
to an Employee, since their status is controlled from the Employees page only (see the
"Employee status" section of the root `README.md` for why). A disabled row still renders
normally; it just can't be checked or included in a bulk action.

### Status pills

`shared/StatusBadge` renders a status string as a colored `Badge`. `STATUS_STYLES` maps
Title-Case status labels to color classes — one set for `ProfessionalStatus`
(`Pending` / `Active` / `Rejected` / `Suspended` / `Blocked`) and one for `EmployeeStatus`
(`Active` / `On Leave` / `Suspended` / `Terminated`, plus `Invited`/`Inactive` for other
account states). Pass whatever label your row already displays:

```jsx
<StatusBadge status={row.status} />
```

Adding a new status value elsewhere means adding its label to `STATUS_STYLES` too, or it
falls back to the default (unstyled outline) badge.
