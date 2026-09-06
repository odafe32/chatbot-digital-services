# Chatbot for Banking FAQs and Digital Services

A web-based conversational chatbot that provides automated responses to banking-related inquiries and guides users through digital banking services. Developed as a BSc. Computer Science final-year project at Nasarawa State University, Keffi.

**Author:** Odula Gerard Adegye — `FT22BCMP0519`
**Supervisor:** Mr. Muhammad Jibril
**Department:** Computer Science, Nasarawa State University, Keffi
**Date:** June, 2026


<!-- Admin created:
  Username: admin@bankchat.com
  Password: admin123

Sample user created:
  Email: user@test.com
  Password: user123 -->


---

## Table of Contents

- [Overview](#overview)
- [Problem Statement](#problem-statement)
- [Objectives](#objectives)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Data Architecture](#data-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Running the Project](#running-the-project)
- [Deployment (Vercel)](#deployment-vercel)
- [Scope & Limitations](#scope--limitations)
- [License](#license)

---

## Overview

The banking sector has shifted toward digital service delivery, increasing the volume of customer inquiries about account management, transactions, loans, cards, and internet banking. Traditional support channels (call centers, emails, branch visits) suffer from long wait times and limited availability.

This project implements an intelligent chatbot that provides **24/7 automated support** for banking FAQs and digital services through a conversational web interface. It reduces the workload on customer support personnel, improves response time, and makes banking information more accessible.

## Problem Statement

Existing banking chatbot systems are limited by:

- Reliance on predefined responses and restricted knowledge bases
- Inability to understand variations in user query phrasing
- Limited service coverage
- Fragmented support across multiple channels

This project addresses these gaps with a centralized, accurate, and user-friendly chatbot platform.

## Objectives

1. **Design** the architecture of the chatbot system.
2. **Develop** an algorithm for query processing and response generation.
3. **Implement** a functional chatbot system for banking services.

## Features

### Customer-facing

- Conversational chat interface for banking inquiries
- Instant responses to frequently asked banking questions
- Conversation history persistence
- Secure user authentication (email + password)
- 24/7 availability

### Administrator-facing

- Admin dashboard for system management
- Knowledge base management (create / edit / delete banking FAQs)
- Conversation log monitoring
- System logs for activity tracking and auditing
- Role-based access control

## Tech Stack

| Layer | Technology |
| --- | --- | --- | --- |
| **Frontend (Presentation)** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4 |
| **Backend (Application)** | Next.js Route Handlers (API routes), Node.js runtime |
| **Database (Data)** | PostgreSQL via Prisma ORM |
| **Authentication** | NextAuth.js (Credentials provider) + bcryptjs |
| **AI / Chatbot Engine** | OpenAI API (GPT-4o-mini) |
| **Deployment** | Vercel + Vercel Postgres (or Neon / Supabase) |

## System Architecture

The system follows a **three-tier architecture**:

1. **Presentation Layer** — The user interface where customers interact with the chatbot and administrators manage the system. Built with Next.js App Router and Tailwind CSS.
2. **Application Layer** — Core system logic: message processing, intent recognition, response generation, authentication, and admin operations. Implemented as Next.js API Route Handlers.
3. **Data Layer** — Stores banking FAQs, conversation logs, user accounts, admin credentials, and system logs. Implemented with PostgreSQL and Prisma ORM.

```
[Browser / Mobile]
       |
       v
+--------------------------+
|  Presentation Layer      |  Next.js App Router + Tailwind
|  (Chat UI, Admin Panel)  |
+----------+---------------+
           |
           v
+--------------------------+
|  Application Layer       |  Route Handlers + NextAuth + OpenAI
|  (Intent, Response, Auth)|
+----------+---------------+
           |
           v
+--------------------------+
|  Data Layer              |  PostgreSQL + Prisma
|  (FAQs, Logs, Users)     |
+--------------------------+
```

## Data Architecture

The database consists of five core entities (mapped from the thesis ERD):

| Table | Purpose |
| --- | --- |
| `User` | Customer accounts (email, password hash, name) |
| `Faq` | Banking knowledge base (question, answer, category) |
| `Conversation` | Chat sessions linked to a user |
| `Message` | Individual user/bot messages within a conversation |
| `Admin` | Administrator credentials and roles |
| `SystemLog` | Audit trail of system activity |

### Relationships

- One `User` -> many `Conversation`s
- One `Conversation` -> many `Message`s
- `Faq` entries are referenced by the chatbot engine for response generation
- `SystemLog` entries link to `User` for activity tracking

## Project Structure

```
app/
├── page.tsx                  # Landing page
├── chat/page.tsx             # Customer chat interface
├── login/page.tsx            # Login
├── register/page.tsx         # Signup
├── admin/                    # Admin panel
│   ├── page.tsx              # Dashboard
│   ├── faqs/page.tsx         # Knowledge base management
│   └── logs/page.tsx         # Conversation & system logs
└── api/
    ├── auth/[...nextauth]/route.ts
    ├── register/route.ts
    ├── chat/route.ts         # Chatbot interaction engine
    └── admin/
        ├── faqs/route.ts     # FAQ CRUD
        └── logs/route.ts
lib/
├── prisma.ts                 # Prisma client singleton
└── auth.ts                   # NextAuth config
prisma/
└── schema.prisma
```

## Getting Started

### Prerequisites

- Node.js 18.18+ (LTS recommended)
- npm (or pnpm / yarn)
- A PostgreSQL database (local, Vercel Postgres, Neon, or Supabase)
- An OpenAI API key

### Installation

```bash
# 1. Install dependencies
npm install prisma @prisma/client next-auth @auth/prisma-adapter bcryptjs openai pg
npm install -D @types/bcryptjs @types/pg

# 2. Initialize Prisma with PostgreSQL
npx prisma init --datasource-provider postgresql
```

## Environment Variables

Create a `.env.local` file in the project root:

```env
# PostgreSQL connection string (from Vercel Postgres / Neon / Supabase)
DATABASE_URL="postgresql://user:password@host:5432/dbname"

# OpenAI API key
OPENAI_API_KEY="your_openai_api_key_here"

# NextAuth
NEXTAUTH_SECRET="run: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"
```

## Database Setup

After defining your models in `prisma/schema.prisma`, push the schema to the database and generate the Prisma client:

```bash
npx prisma db push
npx prisma generate
```

To seed the knowledge base with initial banking FAQs (optional but recommended):

```bash
npx prisma db seed
```

## Running the Project

```bash
# Development
npm run dev
# -> http://localhost:3000

# Production build
npm run build
npm run start

# Lint
npm run lint
```

## Deployment (Vercel)

This project is designed for Vercel deployment.

1. Push your code to a GitHub repository.
2. Import the repository into [Vercel](https://vercel.com/new).
3. In your Vercel project dashboard, go to **Storage -> Create Database -> Postgres**.
4. Vercel automatically injects `DATABASE_URL` — no manual env var needed in production.
5. Add `OPENAI_API_KEY`, `NEXTAUTH_SECRET`, and `NEXTAUTH_URL` in **Project Settings -> Environment Variables**.
6. Deploy. Vercel will run `prisma generate` and `next build` automatically.

> **Note:** SQLite will NOT work on Vercel (ephemeral filesystem). PostgreSQL is required for production deployment.

## Scope & Limitations

This system provides **informational support** for banking FAQs and digital services. It does **not** include:

- Machine learning-based personalization
- Voice recognition
- Integration with live banking transaction systems
- Real-time account management
- Automated financial advisory services

The chatbot operates within a controlled knowledge base of banking FAQs and digital service guidance.

## License

This project is submitted as part of the requirements for the award of a Bachelor of Science (BSc.) degree in Computer Science at Nasarawa State University, Keffi. (c) 2026 Odula Gerard Adegye.
