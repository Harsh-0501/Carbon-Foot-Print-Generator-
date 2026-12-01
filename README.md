# EcoTrack — Carbon Footprint Tracker

EcoTrack is a full-featured web application built with **Next.js 16**, **JavaScript (ES6+)**, **Tailwind CSS**, **Prisma (ORM)**, **Recharts**, and **TanStack Query** to help users log daily activities (transport, energy, food, shopping), calculate carbon emissions (CO2e), set reduction goals, and visualize ecological impacts.

---

## Features

- **Activity CRUD**: Log commutes, domestic energy bills, meals, and shopping logs.
- **Server-Side Emission Calculation**: Compute carbon equivalents (CO2e) server-side based on EPA & DEFRA emission factors, adjusting for local country/regions with automatic global fallbacks.
- **Interactive Dashboards**: Render category distributions and daily trend charts benchmarked against national averages.
- **Carbon Reduction Goals**: Set custom reduction goals (e.g., save 15% in 3 months) and track progress compared to historical baselines.
- **Secure Authentication**: Register and log in securely with email/password credentials (salted using `bcryptjs`) or via Google OAuth.

---

## Technical Stack

- **Framework**: Next.js 16 (App Router), React 19
- **Database ORM**: Prisma (configured with PostgreSQL)
- **Styling**: Tailwind CSS v4
- **Charts**: Recharts
- **State & Data Fetching**: TanStack Query (React Query)
- **Validation**: Zod

---

## Getting Started

### 1. Prerequisites
- **Node.js**: v18.x or newer (v24.x recommended)
- **npm**: v9.x or newer

### 2. Installation
Clone this repository (or navigate to its root directory) and install dependencies:
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root of the project (copy from `.env.example`):
```bash
cp .env.example .env
```

Ensure the following variables are configured:
```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public" # PostgreSQL connection URL
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-32-character-secret-key-goes-here-12345"

# (Optional) Configured for Google OAuth login
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

> [!NOTE]
> Ensure you have a running PostgreSQL database instance (local or hosted like Supabase, Neon) and configure its connection string in `DATABASE_URL`.

### 4. Database Setup & Seeding
Generate and run migrations against your PostgreSQL instance to initialize the database, then seed the emission factors table:
```bash
npx prisma migrate dev --name init
npx prisma db seed
```

### 5. Running the Application
Start the development server:
```bash
npm run dev
```

Open your browser to [http://localhost:3000](http://localhost:3000) to view the application.

---

## Project Structure

```
carbon-tracker/
├── prisma/
│   ├── schema.prisma            # PostgreSQL schema definitions
│   └── seed.js                  # Seeds EmissionFactor table (EPA & DEFRA factors)
├── src/
│   ├── app/
│   │   ├── (auth)/              # Signup & Login page templates
│   │   ├── (dashboard)/         # Dashboard, Activities, and Goals layouts & pages
│   │   ├── api/                 # NextAuth, signup, activities, goals, and stats REST routes
│   │   ├── layout.jsx           # Global Providers registration
│   │   └── page.jsx              # Beautiful landing/marketing page
│   ├── components/
│   │   ├── charts/              # Recharts CategoryBreakdown and Trend visualizations
│   │   ├── forms/               # ActivityForm with cascading inputs
│   │   ├── layout/              # Shared Navbar and Sidebar components
│   │   └── Providers.jsx        # Client side NextAuth & TanStack Query providers
│   ├── lib/
│   │   ├── auth.js              # NextAuth configuration and providers
│   │   ├── emissions.js         # Carbon calculation engine
│   │   ├── prisma.js            # Prisma client singleton helper
│   │   └── validations.js       # Zod verification schemas
└── README.md
```

---

## Verification & Testing

Verify that your build succeeds without errors:
```bash
npm run build
```

The app will compile static and dynamic page assets and list available route segments.
