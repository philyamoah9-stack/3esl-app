# 3ESL Business Manager

Full-stack business management app for 3ESL Company Limited.
Built with React + Vite, Supabase (auth + database), and deployed on Vercel.

---

## SETUP GUIDE (follow in order)

### STEP 1 — Supabase

1. Go to https://supabase.com and open your project (or create a new one)
2. Click **SQL Editor** in the left sidebar
3. Paste the entire contents of `supabase_schema.sql` and click **Run**
4. Go to **Project Settings → API**
5. Copy your **Project URL** and **anon/public key** — you'll need them next

### STEP 2 — Environment variables

Create a file called `.env` in the root of this folder:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### STEP 3 — Run locally

```bash
npm install
npm run dev
```

Visit http://localhost:5173 — you should see the login page.

### STEP 4 — Create your first user

1. Go to your Supabase project → **Authentication → Users → Add user**
2. Enter email + password for yourself
3. Then in **SQL Editor**, run:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'your@email.com';
   ```
4. Sign in on your app — you now have full admin access

### STEP 5 — Add team members

For each team member:
1. Supabase → Authentication → Add user → enter their email + temporary password
2. Set their role in SQL Editor:
   ```sql
   -- Manager (all modules except payroll):
   UPDATE public.profiles SET role = 'manager' WHERE email = 'manager@3esl.com';

   -- Staff (inventory + expenses only):
   UPDATE public.profiles SET role = 'staff' WHERE email = 'staff@3esl.com';
   ```
3. Share their credentials — they can change password after first login

---

## DEPLOY TO VERCEL

### Option A — GitHub (recommended)

1. Push this folder to a new GitHub repo:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/3esl-app.git
   git push -u origin main
   ```

2. Go to https://vercel.com → **New Project** → import from GitHub
3. Vercel auto-detects Vite — click **Deploy**
4. Add environment variables in Vercel:
   - Go to your project → **Settings → Environment Variables**
   - Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
5. Redeploy (Deployments → Redeploy)

### Option B — Vercel CLI

```bash
npm i -g vercel
vercel
# Follow prompts, then add env vars in Vercel dashboard
```

---

## CUSTOM DOMAIN

1. In Vercel → your project → **Settings → Domains**
2. Add your domain (e.g. `app.3esl.com`)
3. Vercel gives you DNS records — add them in your domain registrar
4. Done — usually propagates within minutes

---

## ROLE PERMISSIONS

| Module         | Admin | Manager | Staff |
|----------------|-------|---------|-------|
| Dashboard      | ✓     | ✓       | ✓     |
| Invoices       | ✓     | ✓       | ✗     |
| Quotes         | ✓     | ✓       | ✗     |
| Payroll        | ✓     | ✗       | ✗     |
| Inventory      | ✓     | ✓       | ✓     |
| Expenses       | ✓     | ✓       | ✓     |
| Clients/Vendors| ✓     | ✓       | ✗     |

Permissions are enforced both in the UI (nav hides restricted items)
and in the database (Supabase Row Level Security).

---

## TECH STACK

- **Frontend**: React 18 + Vite
- **Auth + Database**: Supabase (PostgreSQL + RLS)
- **Hosting**: Vercel
- **Styling**: Plain CSS (no UI library dependencies)
