# Únete Web

Únete Web is a small waiting-list app. Visitors enter an email address, and the homepage shows how many people have joined. It was built to practice connecting a Node.js application to MySQL.

## Screenshots

### Desktop

![Únete homepage in a desktop browser with the waiting-list count and signup form](docs/assets/waitlist-desktop.webp)

### Mobile

![Únete signup confirmation and updated waiting-list count in a mobile browser](docs/assets/waitlist-mobile.webp)

## Features

- Public signup form with a responsive layout and a visible label for the email field.
- Server-side email validation and duplicate handling.
- Waiting-list count calculated from the database.

## Architecture

```mermaid
flowchart LR
    Browser -->|Homepage and signup requests| Express
    Express -->|Render homepage| EJS
    Express -->|Count and insert signups| MySQL[(MySQL)]
```

[app.js](app.js) handles requests and database queries. [views/home.ejs](views/home.ejs) renders the page, and [public/app.css](public/app.css) controls the layout.

## Data model

[schema.sql](schema.sql) creates the `join_us` database and its `users` table. The email address is the primary key. MySQL sets the signup timestamp when it inserts a row.

| Column | Type | Purpose |
| --- | --- | --- |
| `email` | `VARCHAR(254)` | Unique address stored in lowercase for new signups |
| `created_at` | `TIMESTAMP` | Time the database recorded the signup |

## Technologies

Node.js, Express, EJS, CSS, MySQL, and the `mysql2` driver.

## Requirements

- Node.js 22 or newer and npm
- A running MySQL server and its `mysql` command-line client
- A MySQL account with permission to initialize the schema

## Local setup

Run the following commands from PowerShell. The MySQL client prompts for the database administrator password.

```powershell
git clone https://github.com/OscarLP1/unete-web.git
cd unete-web
npm ci
Get-Content -Raw schema.sql | mysql -u root -p
Copy-Item .env.example .env
```

Create a dedicated account for the application. In a MySQL administrator session, replace the example password before running the following commands.

```sql
CREATE USER 'join_us'@'127.0.0.1' IDENTIFIED BY 'replace-with-a-local-password';
GRANT SELECT, INSERT ON join_us.users TO 'join_us'@'127.0.0.1';
```

Set `DB_PASSWORD` in `.env` to the password for that account. Start the server and open [the local homepage](http://localhost:3000).

```powershell
npm start
```

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `DB_HOST` | `127.0.0.1` | Database host |
| `DB_PORT` | `3306` | Database port |
| `DB_USER` | `join_us` | Application database account |
| `DB_PASSWORD` | Empty | Password for the database account |
| `DB_NAME` | `join_us` | Database containing the `users` table |

## Scripts

| Command | Purpose |
| --- | --- |
| `npm start` | Start the app |
| `npm run dev` | Start the app and restart after changes to imported JavaScript files |

## HTTP routes

| Method | Path | Access | Behavior |
| --- | --- | --- | --- |
| GET | `/` | Public | HTML page with the current signup count |
| POST | `/register` | Public | Accepts the URL-encoded `email` field and redirects to the homepage |
| GET | `/joke` | Public | Returns a plain-text message |
| GET | `/random_number` | Public | Returns a plain-text message with a random integer from 0 to 99 |

```powershell
curl.exe -i --data-urlencode "email=demo@example.com" http://localhost:3000/register
```

A successful insert returns `303 See Other` with `Location: /?status=joined`. An existing email redirects to `/?status=existing`, and an invalid email redirects to `/?status=invalid`. Database errors return HTTP 500.

## Signup flow

1. The browser submits the form to `POST /register`.
2. The server trims, lowercases, and validates the address before attempting the insert.
3. The database enforces uniqueness. The browser follows the redirect and the server renders the result message alongside the current signup count.

## Verification

With the app running against a development database, open the homepage and submit a fresh address. Confirm the success message and a count increase of one. Submit the same address again and confirm the duplicate message and the same count. To verify server-side validation, repeat the curl example with `email=invalid` and check the redirect to `/?status=invalid`.

## Deployment

Initialize the schema on the target database, set the environment variables on the host, install dependencies with `npm ci --omit=dev`, and launch with `npm start`. Serve the public endpoint over HTTPS and give the app database account access only to the operations it needs.

## Security

Signup is public. Database credentials belong in `.env` or the hosting platform's secret store. The app binds email values as query parameters and displays only the aggregate count on the homepage.
