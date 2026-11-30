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

# Step 4: Start the development server with auto-reloading and an instant preview.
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

Run `npm test`, `npm run build`, `npx tsc -p tsconfig.app.json --noEmit` and `npm run lint`. Tests include a local demo flow, component interaction tests and a built Vite preview HTTP smoke test.

## Static demo limitations

There is no database, storage service or real authentication. Data comes from `src/utils/mockData.ts` and is held in memory in the current page only. Registration, fund edits, removals and gallery entries reset on reload and are not shared with other tabs or users. Gallery uploads add filenames only; file contents are not stored or displayed. Inactive contribution and gallery controls are disabled. Do not enter sensitive information or use this demo for real community data.

Sign in as `priya.sharma@gmail.com` with any password, or as `admin@gmail.com` with `admin@123`. Member passwords, including the registration password, are not saved or checked. These credentials do not provide security. Registration requires a name and valid, unique email and does not ask for age. Seeded members may have an age; new members show "Not provided".

Members can select **Profile** on Home and **Back to Home** to return. Logout is available on both screens; a new session starts on Home. Administrators have a separate demo dashboard.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Build with `npm run build` and deploy `dist` at the domain root. To check the built app locally, run `npm run preview` after building and open the Local URL printed by Vite. Unknown app URLs return to the sign-in screen. Direct visits and refreshes need the host to serve `index.html` for non-file paths (SPA fallback); `public/_redirects` provides this on Netlify-compatible hosts. Configure the equivalent rewrite on other hosts, including Lovable if needed. Vite's development and preview servers already provide the fallback. A full-page 404 from a deployment can occur before the app loads; check its URL, deployment version, asset responses and host rewrite separately. Local preview does not validate another host's configuration.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)
