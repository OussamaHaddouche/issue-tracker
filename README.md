# Issue Tracker

A web app for tracking issues, built with Next.js and a small Node.js API.

This is still early and will change, especially the API. For now it's a plain Node HTTP server that keeps its data in a JSON file. It will move to Postgres later.

## What works today

The issues page lists every issue, most recently updated first, 20 per page. You can filter by label and priority, and the filters stay in the URL. The app follows your system's light or dark theme.

The issue detail page only shows the issue ID so far. The "New issue", "Search" and "Ask" links don't have pages yet.

## Roadmap

- [x] Plain Node API with a JSON file, and the issues page
- [ ] Postgres instead of the JSON file
- [ ] AI triage: suggest labels and a priority for new issues
- [ ] Search by meaning, with embeddings
- [ ] "Ask" page: answers questions about the issues and links to its sources
- [ ] Accounts and workspaces
- [ ] First deploy, with CI
- [ ] Caching, background jobs and monitoring

## Tech stack

The web app uses Next.js 16, React 19, Tailwind CSS 4 and shadcn/ui (on Base UI). The API uses Node's built-in `http` module and runs with tsx. Both are written in TypeScript and live in one pnpm workspace, with Biome for linting and formatting.

## Getting started

You need [Node.js](https://nodejs.org) (developed on v24) and [pnpm](https://pnpm.io) 10.

Install the dependencies from the root of the repository:

```bash
pnpm install
```

Start the API:

```bash
pnpm api
```

In a second terminal, start the web app:

```bash
pnpm web --port 3001
```

Then open [http://localhost:3001](http://localhost:3001). The API uses port 3000, which is also the Next.js default, so the web app needs a different port.

The web app looks for the API at `http://127.0.0.1:3000`. To use another address, set the `API_URL` environment variable, for example in `web/.env.local`.

## API

These are the current endpoints. Expect them to change.

| Method | Path          | Description                                   |
| ------ | ------------- | --------------------------------------------- |
| `GET`  | `/issues`     | Returns all issues                            |
| `GET`  | `/issues/:id` | Returns one issue                             |
| `POST` | `/issues`     | Replaces all issues with the JSON array you send |

Careful with `POST /issues`: it overwrites `api/issues.json` instead of adding an issue.

An issue looks like this:

```json
{
  "id": 146,
  "title": "Login fails after password reset",
  "description": "After resetting the password, the first login attempt returns a 401 even with the new password.",
  "labels": ["auth", "bug"],
  "priority": "High",
  "createdAt": "2026-12-14T10:00:00.000Z",
  "updatedAt": "2026-12-15T10:00:00.000Z"
}
```

`priority` is `"High"`, `"Medium"`, `"Low"` or `null`.

## Project structure

```text
api/   HTTP server and sample issues (issues.json)
web/   Next.js app
```

## Scripts

Run these from the root of the repository.

| Command       | Description                          |
| ------------- | ------------------------------------ |
| `pnpm api`    | Start the API                        |
| `pnpm web`    | Start the web app in development     |
| `pnpm lint`   | Lint and apply safe fixes with Biome |
| `pnpm format` | Format the code with Biome           |
