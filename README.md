# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/06d4edca-bd2f-4f70-9969-f90c5afaa6e1

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/06d4edca-bd2f-4f70-9969-f90c5afaa6e1) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the SQLite API server (port 3001) and the Vite dev server together.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## Tests

Run `npm test` to check the shared green heading style, the pink login and registration screen, authentication, member welcome age display, and Home–Profile navigation. Interaction tests use mocked services; `server/server.test.ts` tests the API against an in-memory SQLite database.

The login and registration screen uses a local pink palette; headings and colors elsewhere retain their existing styles.

After signing in, members can select **Profile** on Home to view their details and **Back to Home** to return. Logout is available on both screens; a new member session starts on Home. Administrators continue to use the separate dashboard.

Registration does not ask for age or submit it for new members. Existing saved ages are retained; the member home welcome shows the saved age in red below the user's name, or "Not provided" when no age is saved.

## Database (SQLite)

Data lives in a SQLite file (`data/app.db`, git-ignored) owned by a small Express server in `server/`; the browser talks to it through `/api` (proxied by Vite). Tables: `users` (passwords stored as bcrypt hashes), `financial_data`, `contributions` (what each person gave; fund totals are the sum), `media_files` (files saved in `uploads/`, git-ignored), `sessions`.

- `npm run dev` runs the API and Vite; `npm run server` runs only the API.
- Env: `PORT` (3001), `DB_FILE`, `UPLOADS_DIR`, `ADMIN_PASSWORD` (seeded admin `admin@gmail.com`, default password `admin@123`; change it outside demos).
- Admins record contributions on the dashboard and see each person's amount and the total per fund.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- SQLite (better-sqlite3) with an Express API

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/06d4edca-bd2f-4f70-9969-f90c5afaa6e1) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)
