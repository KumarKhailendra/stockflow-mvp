# StockFlow MVP

StockFlow MVP is a multi-tenant SaaS inventory management application built with Next.js App Router, TypeScript, Tailwind CSS, MongoDB, Mongoose, and JWT authentication.

The app supports organization-based user accounts, protected product management, inventory dashboard metrics, low-stock status indicators, Swagger API testing, and a simple SaaS-style UI.

## Tech Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- MongoDB Atlas
- Mongoose
- JWT authentication
- bcryptjs password hashing
- react-hot-toast notifications
- lucide-react icons

## Features

- Organization creation
- User signup and login
- JWT auth with tenant-aware payloads
- Protected middleware for dashboard, settings, and product APIs
- Product CRUD
- Organization-specific product isolation
- Dashboard with total products, total inventory quantity, and low-stock products
- Product search by name or SKU
- Swagger API docs at `/api-docs`

## Project Structure

```txt
src/
  app/
    api/
      auth/
      organizations/
      products/
      openapi/
    dashboard/
    login/
    products/
    settings/
    signup/
  components/
  lib/
  middleware/
  models/
middleware.ts
```

Important files:

- `src/lib/db.ts` - reusable MongoDB/Mongoose connection
- `src/models/*` - Mongoose models
- `middleware.ts` - protected route/API middleware
- `src/middleware/auth.ts` - JWT verification helpers
- `src/lib/client-auth.ts` - browser session helpers

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Update `.env.local` with your MongoDB Atlas connection string and JWT secret.

Run the development server:

```bash
npm run dev
```

Open:

```txt
http://localhost:3000
```

## Environment Variables

Required variables:

```env
MONGODB_URI="mongodb+srv://<username>:<password>@<cluster-url>/stockflow-mvp?retryWrites=true&w=majority"
JWT_SECRET="replace-with-a-long-random-secret"
```

`MONGODB_URI` is used by Mongoose to connect to MongoDB.

`JWT_SECRET` is used to sign and verify authentication tokens. Use a long random string in production.

Do not commit `.env.local`. Use `.env.example` only as a safe template.

## MongoDB Atlas Setup

1. Create a MongoDB Atlas account.
2. Create a new project and cluster.
3. Create a database user under Database Access.
4. Add your IP address under Network Access for local development.
5. For Vercel deployment, allow access from Vercel by using `0.0.0.0/0`, or configure a stricter network strategy if your plan supports it.
6. Copy the connection string from Atlas.
7. Replace `<username>`, `<password>`, and `<cluster-url>` in `MONGODB_URI`.
8. Use a database name such as `stockflow-mvp`.

Example:

```env
MONGODB_URI="mongodb+srv://app-user:strong-password@cluster0.example.mongodb.net/stockflow-mvp?retryWrites=true&w=majority"
```

## Available Scripts

```bash
npm run dev
```

Starts the local development server.

```bash
npm run lint
```

Runs ESLint.

```bash
npm run typecheck
```

Runs TypeScript checks without emitting files.

```bash
npm run build
```

Creates a production build.

```bash
npm run start
```

Starts the production server after building.

## Production Readiness Checklist

Before deployment:

```bash
npm run lint
npm run typecheck
npm run build
```

Confirm:

- `MONGODB_URI` points to the production MongoDB Atlas database.
- `JWT_SECRET` is set and strong.
- MongoDB Atlas network access allows the deployment environment.
- Signup, login, dashboard, and products work locally.
- `.env.local` is not committed.

## Deploying to Vercel

### Option 1: Vercel Dashboard

1. Push this project to GitHub.
2. Go to [Vercel](https://vercel.com).
3. Click Add New Project.
4. Import the GitHub repository.
5. Keep the framework preset as Next.js.
6. Add environment variables:
   - `MONGODB_URI`
   - `JWT_SECRET`
7. Click Deploy.

Vercel will run:

```bash
npm install
npm run build
```

### Option 2: Vercel CLI

Install the CLI:

```bash
npm i -g vercel
```

Login:

```bash
vercel login
```

Deploy:

```bash
vercel
```

Add production environment variables:

```bash
vercel env add MONGODB_URI production
vercel env add JWT_SECRET production
```

Deploy to production:

```bash
vercel --prod
```

## Vercel Environment Variables

In the Vercel dashboard:

1. Open the project.
2. Go to Settings.
3. Go to Environment Variables.
4. Add:
   - `MONGODB_URI`
   - `JWT_SECRET`
5. Select Production, Preview, and Development as needed.
6. Redeploy after changing environment variables.

Important: environment variable changes do not affect an already deployed build until you redeploy.

## API Testing

Swagger UI is available at:

```txt
/api-docs
```

Typical API flow:

1. Create organization: `POST /api/organizations`
2. Signup user: `POST /api/auth/signup`
3. Login: `POST /api/auth/login`
4. Copy the JWT token.
5. Use `Authorization: Bearer <token>` for product APIs.

Protected product endpoints:

- `GET /api/products`
- `POST /api/products`
- `GET /api/products/:id`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`

## Tenant Isolation

This is a multi-tenant app. Product data is isolated by `organizationId`.

The JWT contains:

- `sub` - user id
- `email` - user email
- `organizationId` - tenant organization id

Protected product APIs derive `organizationId` from the verified token and apply it to every product query. Client-provided organization IDs are not trusted for product access.

## Common Deployment Issues

### MongoDB connection fails

Check:

- `MONGODB_URI` is present in Vercel.
- Username and password are correct.
- Special characters in passwords are URL-encoded.
- MongoDB Atlas Network Access allows Vercel.
- The database user has read/write permissions.

### Login works locally but not in production

Check:

- `JWT_SECRET` is set in Vercel.
- The app was redeployed after adding env variables.
- Browser cookies are not blocked.
- The deployed app is using the same token secret for signing and verification.

### Product APIs return 401

Check:

- You are logged in.
- The browser has a valid `token` cookie and `stockflow_token` in local storage.
- API requests include `Authorization: Bearer <token>` when testing manually.
- `JWT_SECRET` matches the secret used when the token was generated.

### Build fails on Vercel

Run locally:

```bash
npm run lint
npm run typecheck
npm run build
```

Fix any reported TypeScript, ESLint, or missing environment variable issues.

### Environment variables changed but app still fails

Redeploy the project. Vercel deployments do not automatically rebuild when environment variables are edited.

## Notes

- Do not commit real secrets.
- Keep `.env.local` local only.
- Use strong production passwords and JWT secrets.
- Avoid sharing JWT tokens in screenshots or logs.
