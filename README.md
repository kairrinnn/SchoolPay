# SchoolPay

Application SaaS de gestion des frais scolaires pour les écoles privées.

## Démarrage rapide

### 1. Cloner et installer
```bash
git clone <repo>
cd schoolpay
npm install
```

### 2. Configuration
```bash
cp .env.example .env
```
Remplir les variables dans `.env`:
- `DATABASE_URL`: URL PostgreSQL
- `AUTH_SECRET`: Clé secrète (générer avec `openssl rand -base64 32`)
- `RESEND_API_KEY`: Clé API Resend (optionnel pour MVP)

### 3. Base de données
```bash
npm run db:migrate
npm run db:seed
```

### 4. Lancer
```bash
npm run dev
```

## Comptes de démonstration
- `director@demo.com` / `demo1234` (Directeur)
- `admin@demo.com` / `demo1234` (Administrateur)
- `comptable@demo.com` / `demo1234` (Comptable)

## Stack technique
- **Frontend**: Next.js 14, React, TypeScript, TailwindCSS, Shadcn UI
- **Backend**: Next.js API Routes
- **Base de données**: PostgreSQL avec Prisma ORM
- **Auth**: Auth.js (NextAuth v5)
- **Validation**: Zod
- **Email**: Resend
