# Wais

*Your reliable expense tracker*

Wais helps you track everyday spending in Philippine pesos. Record a jeepney fare, lunch, or a grocery run, then see how much you spent and which categories account for it. Each account has its own expenses and categories.

## Using Wais

1. **Record a purchase.** Sign up, log in, and choose **Add expense** from **Dashboard** or **Expenses**. Enter the date, a description, a category, and a positive peso amount with up to two decimal places. For example, record a jeepney ride under **Transport** for **₱15.00**. Choose **Add new category** if you need one.
2. **Review your spending.** The dashboard opens on **This month**. Switch to **Today**, **This week**, or **This year** to see totals and a category breakdown for that period. The five most recent expenses appear below. Periods use Manila time, and weeks start on Monday.
3. **Find or correct an entry.** Open **Expenses** and filter by month, date range, or category. Edit a row to correct its details. Changing its category removes the previous category from your list once none of your active or archived expenses use it.
4. **Undo a deletion.** Deleting an expense moves it to **Deleted expenses** and removes it from spending totals. Choose **Restore** to return it to the active list and include it in totals again.
5. **Manage your account.** Open **Profile** to edit your name or email address, change your password, or sign out.

## Technology stack

| Technology | Role in Wais |
| --- | --- |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/react/react-original.svg" width="24" height="24" alt=""> React 19 | Renders the dashboard, expense forms, and account screens. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/typescript/typescript-original.svg" width="24" height="24" alt=""> TypeScript | Defines the frontend types for expenses, categories, and API responses. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/vitejs/vitejs-original.svg" width="24" height="24" alt=""> Vite 7 | Builds the frontend and proxies local API requests. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/tailwindcss/tailwindcss-original.svg" width="24" height="24" alt=""> Tailwind CSS 4 | Styles the responsive interface alongside the project’s CSS. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/csharp/csharp-original.svg" width="24" height="24" alt=""> C# | Implements account and expense operations. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/dotnetcore/dotnetcore-original.svg" width="24" height="24" alt=""> ASP.NET Core 10 | Serves the API and manages cookie-based sessions. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/entityframeworkcore/entityframeworkcore-original.svg" width="24" height="24" alt=""> Entity Framework Core | Reads and writes expense records through the Npgsql provider. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/postgresql/postgresql-original.svg" width="24" height="24" alt=""> PostgreSQL | Stores users, expenses, and each user’s categories. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/playwright/playwright-original.svg" width="24" height="24" alt=""> Playwright | Tests account and expense workflows through the API and browser. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/docker/docker-original.svg" width="24" height="24" alt=""> Docker | Packages the API for the Render deployment. |
| <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/cloudflare/cloudflare-original.svg" width="24" height="24" alt=""> Cloudflare Workers | Serves the built frontend and forwards API requests. |

Logo artwork comes from [Devicon](https://devicon.dev/).

## Run locally

These PowerShell commands assume a local PostgreSQL server on port 5432, PostgreSQL command-line tools on your PATH, the .NET 10 SDK, and Node.js 22.19 or later with npm. Start in the project root.

### 1. Create the database

For a fresh installation, create the `wais` database and apply both SQL migrations in order. The commands use the local `postgres` role.

```powershell
createdb -h localhost -U postgres wais
psql -h localhost -U postgres -d wais -v ON_ERROR_STOP=1 -f backend/Migrations/001_private_expense_categories.sql
psql -h localhost -U postgres -d wais -v ON_ERROR_STOP=1 -f backend/Migrations/002_archive_expenses.sql
```

### 2. Start the API

The connection script prompts for your database password and stores the connection string in .NET user secrets. The HTTP launch profile starts the API on port 5072.

```powershell
./backend/Connect-Database.ps1 -DatabaseUser postgres
dotnet run --project backend --launch-profile http
```

### 3. Start the frontend

In a second terminal, run the following from the project root. Open the local URL printed by Vite and choose **Sign up** to create your account.

```powershell
cd frontend
npm ci
npm run dev
```

## Build and test

Run `npm run build` in `frontend` to type-check the app and create the production bundle in `frontend/dist`. Run `dotnet build backend` from the project root to build the API.

The integration suite creates disposable PostgreSQL databases, tests the migrations, starts a temporary API and frontend, and exercises the app in Chromium. Configure the PostgreSQL command-line tools and the test API to use the same local role via `PGUSER` and `PGPASSWORD`. The role needs permission to create databases. After installing frontend dependencies, run these commands from the project root.

```powershell
cd frontend
npx playwright install chromium
cd ..
./backend/Test-Expenses.ps1
```
