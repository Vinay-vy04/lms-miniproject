# LMS — Modern Learning Management System

A high-performance, full-stack **Learning Management System (LMS)** engineered with Next.js 14 App Router, TypeScript, Prisma ORM, and PostgreSQL.

---

## 🌟 Capabilities & Features

* **Role-Based Access Control (RBAC)**: Secure separation between Student and Faculty/Instructor accounts with Next.js Edge Middleware protection.
* **Curriculum Management**: Instructors can author courses, organize video lecture sequences, and attach learning materials.
* **Video Lecture Streaming**: Cinema-mode video stage supporting embedded YouTube, Vimeo, and direct video sources.
* **Document Submissions**: Task pipelines with file upload handling (PDF, DOCX, ZIP), submission ledgers, and faculty grading with written feedback.
* **Automated Assessment Engine**: Multi-question MCQ quizzes with automatic scoring, instant results, and eligibility gates.
* **Verified Credentials**: Cryptographically indexed Certificates of Completion with printable export and public online verification (`/verify/[code]`).

---

## 🛠️ Architecture & Tech Stack

* **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Lucide Icons.
* **Backend**: Next.js Route Handlers (`app/api/*`), Next.js Edge Middleware (`middleware.ts`).
* **Database & ORM**: Prisma ORM with SQLite for local development and PostgreSQL schema for cloud deployments (Neon / Supabase / Vercel Postgres).
* **Authentication**: JWT authentication with HTTP-only cookies and `bcryptjs` password hashing.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Synchronize Database & Seed
```bash
npx prisma db push
npm run seed
```

### 3. Run Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## ☁️ Deployment to Vercel (PostgreSQL)

1. Provision a PostgreSQL database on [Neon.tech](https://neon.tech) or [Supabase](https://supabase.com).
2. Switch Prisma schema to PostgreSQL:
   ```bash
   cp prisma/schema.postgresql.prisma prisma/schema.prisma
   ```
3. Set your environment variables in Vercel:
   * `DATABASE_URL`: Your PostgreSQL connection string.
   * `JWT_SECRET`: A secure key for token signing.
4. Deploy the repository to Vercel. `npm run build` runs `prisma generate && next build` automatically.
