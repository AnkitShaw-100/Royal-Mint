# Royal Mint — Transactions & Ledger System

A secure, full-stack transactions application with Clerk authentication, multi-account management, and money transfers backed by an immutable double-entry ledger.

## Technology Stack

### Backend
- Node.js with Express.js (v5)
- MongoDB with Mongoose ODM (multi-document transactions)
- Clerk authentication integration
- Svix for Clerk webhook signature verification
- EmailJS for email notifications
- CORS enabled for cross-origin requests

### Frontend
- React 19 with Vite
- React Router for client-side routing
- Tailwind CSS v4 (dark theme, single neon-lime accent)
- Geist / Geist Mono typography
- Clerk React SDK for authentication (with `@clerk/themes` dark theme)
- `react-icons` and `lucide-react` for iconography
- `framer-motion` for scroll-driven landing animations
- Custom accessible dropdown (replaces Radix Select); a few Radix primitives remain for dialog/tooltip
- Fully responsive: desktop sidebar + mobile bottom navigation

## Features Implemented

### Authentication
- Clerk-based user authentication and account management
- Secure API routes with custom middleware authentication using x-clerk-id header
- User profile synchronization from Clerk to database

### User Management
- User registration and profile creation
- User data synchronization from Clerk
- Profile information retrieval
- Email notifications on account registration

### Account Management
- Create multiple bank accounts per user (INR)
- New accounts are auto-funded with a welcome bonus (₹10,000) from an internal platform funding account
- View all user accounts
- Account status management (ACTIVE, FROZEN, CLOSED)
- Real-time balance calculation from ledger entries
- Account details and metadata

### Transactions
- Money transfer between accounts
- Built-in demo recipient ("Ankit") so every user can make a real transfer without creating a second account
- Idempotency key support for safe transaction retry
- Transaction status tracking (PENDING, COMPLETED, FAILED, REVERSED)
- Email notifications for successful and failed transactions
- Transaction history with timestamps
- Secure authorization checks for account ownership

### Ledger System
- Immutable ledger entries for audit trail
- Double-entry bookkeeping (DEBIT/CREDIT)
- Real-time balance calculations from ledger
- Complete transaction history per account
- Ledger entries cannot be updated or deleted, only new entries can be created

### Data Lifecycle (Clerk Webhooks)
- Clerk `user.deleted` webhook (Svix-signed) cascade-deletes the user and everything that belongs to them: their accounts, every transaction touching those accounts, and their ledger entries, in a single MongoDB transaction
- Signature verification with `CLERK_WEBHOOK_SIGNING_SECRET`; other events (`created`, `updated`, `merged`) are acknowledged without action
- The demo recipient and system funding accounts are hard-protected from deletion

### Built-in / System Accounts
- **Demo recipient** (`__demo__ankit__`): a shared "Ankit" account every user can send money to; auto-created on first request
- **Platform funding / system account** (`__system__royal_mint__`, `isSystemUser: true`): funds new-account welcome bonuses; auto-created on demand, so it is safe to delete and will be recreated

### Dashboard
- Overview of total balance across all accounts
- Received vs. sent breakdown (counts and totals)
- Recent transactions display
- Quick access to key features

### User Interface Pages
- **Home**: Landing page with feature overview and call-to-action
- **Dashboard**: Main user hub with account summaries and recent activity
- **Accounts**: Manage accounts, view balances, create new accounts
- **Transfer**: Execute money transfers between accounts with confirmation
- **History**: View complete transaction ledger with filtering and pagination
- **Profile**: Account identity record with copyable IDs; the Clerk account menu (manage account / sign out) lives here
- **Coming Soon**: Placeholder page that footer links route to for unbuilt sections

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── user.controller.js    # User management logic
│   │   ├── account.controller.js # Account operations
│   │   └── transaction.controller.js # Transaction processing
│   ├── middleware/
│   │   └── auth.middleware.js    # Request authentication
│   ├── models/
│   │   ├── user.model.js         # User schema
│   │   ├── account.model.js      # Account schema
│   │   ├── transaction.model.js  # Transaction schema
│   │   └── ledger.model.js       # Immutable ledger schema
│   ├── plugins/
│   │   └── immutable-ledger.plugin.js # Ledger immutability enforcement
│   ├── routes/
│   │   ├── user.routes.js        # User endpoints
│   │   ├── account.routes.js     # Account endpoints (+ demo-recipient)
│   │   ├── transaction.routes.js # Transaction endpoints
│   │   └── webhook.routes.js     # Clerk (Svix) webhook endpoint
│   ├── controllers/
│   │   └── webhook.controller.js # Signature verify + user.deleted cascade
│   └── services/
│       └── email.service.js      # Email notification service
├── server.js                      # Express app initialization
└── package.json

frontend/
├── src/
│   ├── components/
│   │   ├── AppShell.jsx         # Authenticated layout (sidebar + mobile nav)
│   │   ├── Navbar.jsx           # Landing navigation bar
│   │   ├── Footer.jsx           # Footer
│   │   ├── RequireAuth.jsx      # Auth gate
│   │   ├── landing/             # Hero, Features, HowItWorks, FAQ, CTA, Stats
│   │   ├── pages/               # DashboardPage, AccountsPage, TransferPage,
│   │   │                        #   HistoryPage, ProfilePage, ComingSoonPage, HomePage
│   │   └── ui/                  # CustomSelect and shared UI primitives
│   ├── lib/
│   │   ├── api.js               # Backend API client
│   │   ├── clerk.js             # Clerk config helpers
│   │   └── utils.js             # Shared helpers
│   ├── hooks/                   # Custom React hooks (e.g. user sync)
│   ├── App.jsx                  # Routes + ClerkProvider (dark theme)
│   └── main.jsx                 # React entry point
└── package.json
```

## Installation

### Prerequisites
- Node.js (v18 or higher; Express 5 requires it)
- MongoDB (local or MongoDB Atlas)
- EmailJS account (for email notifications)
- Clerk account (for authentication)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Configure environment variables:
```
MONGODB_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:5173

# Clerk webhook signing secret (Svix) for user.deleted cascade cleanup.
# Clerk Dashboard > Webhooks > add endpoint -> /api/webhooks/clerk, copy "Signing Secret".
CLERK_WEBHOOK_SIGNING_SECRET=whsec_your_signing_secret

# EmailJS Configuration
EMAILJS_SERVICE_ID=your_service_id
EMAILJS_TEMPLATE_ID=your_template_id
EMAILJS_PUBLIC_KEY=your_public_key
EMAILJS_PRIVATE_KEY=your_private_key
EMAILJS_FROM_NAME=Royal Mint
EMAILJS_REPLY_TO=support@example.com

# Ledger immutability setting
LEDGER_IMMUTABLE=true
```

5. Start development server:
```bash
npm run dev
```

Server runs on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
VITE_API_URL=http://localhost:5000/api
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

4. Start development server:
```bash
npm run dev
```

Frontend runs on `http://localhost:5173`

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Header
All authenticated endpoints require:
```
x-clerk-id: your_clerk_id
```

### User Endpoints

**POST /users/save**
Create or update user (sync from Clerk)
- Request: `{clerkId, email, firstName, lastName, profileImage}`
- Response: User object with metadata

**GET /users/**
Get all users (requires authentication)
- Response: Array of user objects

**GET /users/:clerkId**
Get user by Clerk ID (requires authentication)
- Response: Single user object

### Account Endpoints

**POST /accounts/create**
Create new account (requires authentication)
- Request: `{currency: "INR", status: "ACTIVE"}`
- Response: Account object

**GET /accounts/**
Get all user accounts (requires authentication)
- Response: Array of account objects for authenticated user

**GET /accounts/demo-recipient**
Get the shared demo recipient ("Ankit") so any user can transfer to it
- Query: `currency` (optional, default `INR`)
- Response: `{recipient: {accountId, name, currency}}`

**GET /accounts/:accountId**
Get specific account (requires authentication)
- Response: Single account object

**GET /accounts/:accountId/balance**
Get account balance (requires authentication)
- Response: `{balance: number}`

**GET /accounts/:accountId/ledger**
Get account ledger entries (requires authentication)
- Response: Array of ledger entries

**GET /accounts/ledger/all**
Get all ledger entries for user (requires authentication)
- Response: Array of all ledger entries across accounts

**PUT /accounts/:accountId/status**
Update account status (requires authentication)
- Request: `{status: "ACTIVE|FROZEN|CLOSED"}`
- Response: Updated account object

**DELETE /accounts/:accountId**
Soft delete account (requires authentication)
- Response: Confirmation message

### Transaction Endpoints

**POST /transactions/create**
Create transaction (requires authentication)
- Request: `{fromAccount, toAccount, amount, idempotencyKey}`
- Response: Transaction object with status

**GET /transactions/**
Get all user transactions (requires authentication)
- Response: Array of transaction objects

**GET /transactions/:transactionId**
Get transaction by ID (requires authentication)
- Response: Single transaction object

**PUT /transactions/:transactionId/status**
Update transaction status (requires authentication)
- Request: `{status: "COMPLETED|FAILED|REVERSED"}`
- Response: Updated transaction object

### Webhook Endpoints

**POST /webhooks/clerk** (also mounted at `/api/webhooks/clerk`)
Clerk (Svix-signed) webhook; no `x-clerk-id` header, verified by signature instead
- Headers: `svix-id`, `svix-timestamp`, `svix-signature`
- Body: raw Clerk event payload (handled with `express.raw`, before `express.json`)
- On `user.deleted`: cascade-deletes the user, their accounts, transactions, and ledger entries
- Other events: acknowledged with `200 ignored`

## Key Features

### Immutable Ledger
- All ledger entries are immutable by default
- Cannot be updated or deleted after creation
- Reversals create new ledger entries instead
- Enforced via plugin middleware on Mongoose schema

### Idempotency
- Transaction creation supports idempotency keys
- Prevents duplicate transactions on retry
- Unique index on idempotencyKey field

### Double-Entry Bookkeeping
- All transactions create DEBIT entry on source account
- All transactions create CREDIT entry on destination account
- Ledger entries track currency, amount, timestamp, and relationship

### Email Notifications
- Registration confirmation emails sent via EmailJS
- Transaction success notifications
- Failed transaction notifications
- Graceful failure if email service unavailable

### Account Status Management
- ACTIVE: Account can send and receive transactions
- FROZEN: Account restricted from operations
- CLOSED: Account marked for closure
- Status validation on transaction operations

## Deployment

### Backend Deployment (Vercel)
The backend is configured with Vercel serverless functions:
- `api/index.js` serves as the entry point
- `server.js` exports the Express app
- CORS configured for deployed frontend URL

### Clerk Webhook Setup
To enable automatic cleanup when a user is deleted in Clerk:
1. Clerk Dashboard > **Webhooks** > **Add Endpoint**, URL: `https://<your-backend>/api/webhooks/clerk`
2. Subscribe to the **`user.deleted`** event
3. Copy the endpoint's **Signing Secret** (`whsec_...`) into `CLERK_WEBHOOK_SIGNING_SECRET` (local `.env` and Vercel env vars)
4. Redeploy the backend, then use Clerk's "Send test" to confirm a `200`

### Frontend Deployment (Vercel)
The frontend is configured with Vite and Vercel:
- Environment variables configured in Vercel dashboard
- Build optimization with Vite
- Static file serving with Vercel CDN

## Database Models

### User
- clerkId (unique, required)
- email (unique, required)
- firstName (optional)
- lastName (optional)
- profileImage (optional)
- isSystemUser (immutable flag)
- timestamps (createdAt, updatedAt)

### Account
- user (reference to User)
- status (ACTIVE, FROZEN, CLOSED)
- currency (default: INR)
- timestamps (createdAt, updatedAt)

### Transaction
- fromAccount (reference to Account)
- toAccount (reference to Account)
- amount (required, min 0)
- status (PENDING, COMPLETED, FAILED, REVERSED)
- idempotencyKey (unique, required)
- timestamps (createdAt, updatedAt)

### Ledger
- account (reference to Account)
- transaction (reference to Transaction)
- direction (DEBIT or CREDIT)
- amount (required, min 0)
- currency (required)
- note (optional)
- timestamps (createdAt, updatedAt)
- IMMUTABLE (cannot be updated after creation)

## Development

### Running Tests
```bash
cd backend
npm test
```

### Code Style
- ESLint configured for JavaScript
- Use consistent formatting across codebase
- Follow established patterns in controller and service files

### Building for Production

Backend:
```bash
npm run build
```

Frontend:
```bash
npm run build
```

## Contributing

1. Create feature branches from main
2. Follow existing code patterns and structure
3. Ensure all endpoints are properly authenticated
4. Add email notifications for user-facing operations
5. Maintain immutability of ledger entries

## License

ISC
