# Expense Tracker (Web) — Page Architecture & Blueprint

## 1. Executive summary and design scope

The tracker lets a person record expenses in Philippine pesos and answer two questions from one dashboard. How much did I spend in the selected period? Which categories account for that amount? The FRS defines three modules. Account Management covers registration, login and profiles. Expense covers entry, listing, filtering and deletion. Summary calculates totals for the expenses currently in view.

**Proposed design choices for review.** Use a TypeScript frontend, an ASP.NET Core API in C#, and PostgreSQL. Start with one application role named `User`, email/password login, an editable display name, and shared preset categories. Open the dashboard with all dates and categories selected. These choices fill details the FRS leaves open.

| Business rule | Expected behavior |
|---|---|
| Expense entry | Date, description, category and amount are required. Amount is positive and has at most two decimal places. |
| Currency | Store amounts in PHP and display two decimal places, for example ₱1,250.50. |
| Ordering | Sort by expense date descending. Use the expense ID as a stable tie-breaker. |
| Filtering | Month includes a year. Each filter works independently. When both are selected, both must match. |
| Summary | Sum every matching expense once. Show one subtotal per represented category. An empty result shows ₱0.00 and no category rows. |

## 2. Roles and access matrix

| Action | Visitor | Signed-in User |
|---|:---:|:---:|
| Register or log in | Yes | Already signed in |
| Read and update own profile | — | Yes |
| Add, view, filter and delete own expenses | — | Yes |
| View own overall and category totals | — | Yes |
| Access another person's expenses or profile | — | — |

Registration assigns the User role on the server. The API checks the role on protected requests and derives the owner from the signed-in identity. The same ownership rule applies to individual deletes, list queries and summary calculations.

## 3. Page and route map

| Page | Route | Access | Main action |
|---|---|---|---|
| Register | `/register` | Public | Create an account |
| Login | `/login` | Public | Start a session |
| Expenses | `/expenses` | User | Review the list and summary, filter, add or delete |
| Profile | `/profile` | User | View account details and update display name |

Expense entry and deletion confirmation open on the dashboard so the user can return to the same filters after either action.

## 4. Detailed page specifications

### Register and login

The registration form collects display name, email and password. Show field errors for missing details or an unusable email. A successful registration creates the account with a unique email and takes the user to login. A successful login opens Expenses. A failed login displays an error and allows another attempt.

### Expenses dashboard

Place the month/year picker and category selector above both the summary and the list. Each control has its own clear action. Keep active selections visible when the list is empty.

| Dashboard element | Behavior |
|---|---|
| Overall total | Display the sum for the active filters. |
| Category breakdown | Show the category name and formatted subtotal for each represented category. With one matching category, its subtotal equals the overall total. |
| Expense list | Show date, description, category, peso amount and a Delete action for each row, newest expense date first. |
| Empty state | Show “No expenses match these filters” for a filtered empty result. For an empty account, show “Add your first expense.” Both show ₱0.00. |

**Add an expense.** Open a form with a calendar date, description, category selector and peso amount. Trim the description and reject blank text. Validate the date, category and amount in the form and again in the API. Accept entries such as 20 or 20.50. Reject zero, negative values and extra decimal places before rounding or storage. Keep the entered values on failure. After a successful save, refresh the list and summary with the current filters. If the new expense falls outside them, acknowledge the save and keep the filters in place.

**Delete an expense.** Identify the selected expense by description, date and amount in the confirmation dialog. Cancel closes the dialog without changing the expense. Confirm submits the delete. After success, refresh the list and summary together. If deletion fails, show an error and retain the last confirmed view.

### Profile

Show the signed-in user's email and display name. Allow the user to change the display name and save. Reject a blank name and show confirmation after a successful update. The profile endpoint operates on the current session's account.

## 5. UI shell and navigation

Use a shared header on signed-in pages with Expenses, Profile and Sign out. Keep Add expense visible on the dashboard. On narrow screens, stack filters and summary above the list and retain all four expense fields on each row or card. Label form controls and move keyboard focus back to the triggering control when a dialog closes, or to the list heading if its row was deleted. Signing out ends the session and returns the user to login.

## 6. Data layer and API

The browser sends requests to the ASP.NET Core API. ASP.NET Core Identity manages credentials, sessions and roles. The API validates input and uses Entity Framework Core to read and write PostgreSQL data.

| Entity | Main fields | Relationships and constraints |
|---|---|---|
| User | ID, unique normalized email, display name | Identity manages password hashes and role membership. One user owns many expenses. |
| Category | ID, unique name | One category can appear on many expenses. The form and filters use the same catalog. |
| Expense | ID, owner ID, expense date, description, category ID, amount | All fields required. Owner and category are foreign keys. Store the date as SQL `date` and the amount as `numeric(18,2)` with a positive-value check. |

| API operation | Purpose |
|---|---|
| `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout` | Create an account, start a session or end it. |
| `GET /api/me`, `PATCH /api/me` | Read the current profile or update the display name. |
| `GET /api/categories` | Return selectable category IDs and names. |
| `POST /api/expenses` | Validate the four expense fields and create a record owned by the current user. |
| `GET /api/expenses` | Accept optional `month=YYYY-MM` and `categoryId`. Return the ordered list, overall total and category subtotals together. |
| `DELETE /api/expenses/{id}` | Delete the matching record scoped to the current owner. Return a missing-record response if no owned row matches. |

For the dashboard read, select the owner's records, apply the month as a range from the first day inclusive to the next month's first day exclusive, then apply the category ID when present. Calculate the summary from that same result set using C# decimal arithmetic. Return money values as decimal strings, such as `"1250.50"`, and format them as pesos for display. When filters change rapidly, apply only the response for the latest selection.

## 7. Implementation sequence and acceptance checks

1. Set up Identity, protected routes and the profile flow. Register two accounts and verify each session can read and change only its own profile.
2. Create the category catalog and expense schema. Exercise the add form with each required field missing and with amounts of 0, −1 and 1.234. Verify that ₱0.01 saves and displays correctly.
3. Build the dashboard read and filters. Use the example below to verify ordering, month boundaries, combined filters and independent clearing.
4. Connect deletion and refresh. Cancel a deletion and verify the totals stay the same. Confirm deletion of the final matching expense and verify an empty list, no category rows and ₱0.00.
5. Verify access through the API as well as the pages. Sign in as the second user and confirm the first user's expenses never appear in the list or totals and cannot be deleted with a known expense ID.

**Filter acceptance example.** One user records Food on June 2, 2026 (₱120.50), Transport on June 30 (₱40.00) and Food on July 1 (₱80.00).

| Selection | Rows, newest first | Overall | Category subtotals |
|---|---|---:|---|
| June 2026 | June 30, June 2 | ₱160.50 | Food ₱120.50, Transport ₱40.00 |
| June 2026 and Food | June 2 | ₱120.50 | Food ₱120.50 |
| Clear month, keep Food | July 1, June 2 | ₱200.50 | Food ₱200.50 |
| Clear category too | July 1, June 30, June 2 | ₱240.50 | Food ₱200.50, Transport ₱40.00 |
| July 2026 and Transport | None | ₱0.00 | None |

## 8. Color Scheme
#10e0e0
#231f20
#ff3f76
#fbc734