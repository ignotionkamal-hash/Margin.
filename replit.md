# Margin - Freelancer Pricing Calculator

## Overview

Margin is a web application that helps freelancers confidently price their projects. It takes inputs like base rate, estimated hours, client type, urgency, and scope clarity to calculate a recommended price with confidence ranges. The application removes pricing anxiety by providing data-driven recommendations rather than relying on gut feeling.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Animations**: Framer Motion for smooth transitions
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite

The frontend follows a pages-based structure with protected routes. Authentication state is managed via the `useAuth` hook which checks session status against the backend.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints under `/api/*`
- **Validation**: Zod schemas shared between client and server
- **Build**: esbuild for production bundling

The backend uses a clean separation between routes, storage layer, and authentication. API routes are defined with typed schemas in `shared/routes.ts` for consistency.

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema validation
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple

Key tables:
- `users` - User accounts (required for Replit Auth)
- `sessions` - Session storage (required for Replit Auth)
- `projects` - Project pricing calculations with tags, outcomes, and final prices

### Authentication
- **Method**: Replit Auth (OpenID Connect)
- **Session Management**: Express sessions stored in PostgreSQL
- **Implementation**: Located in `server/replit_integrations/auth/`

The auth system uses Passport.js with an OIDC strategy. Users are automatically created/updated on login via the `upsertUser` storage method.

### Pricing Calculation Logic
The pricing engine applies multipliers based on:
- Urgency level (low/medium/high)
- Client type (personal/nonprofit/startup/corporate)
- Experience level (junior/mid/senior)
- Scope clarity (affects confidence range)

Calculations are duplicated in both `client/src/lib/pricing.ts` (for live preview) and `server/routes.ts` (for persistence) to ensure consistency.

## External Dependencies

### Database
- PostgreSQL via `DATABASE_URL` environment variable
- Drizzle Kit for migrations (`npm run db:push`)

### Authentication
- Replit Auth OIDC provider
- Requires `ISSUER_URL`, `REPL_ID`, and `SESSION_SECRET` environment variables

### Third-Party Libraries
- **UI Components**: Radix UI primitives with shadcn/ui styling
- **Date Handling**: date-fns
- **HTTP Client**: Native fetch API
- **Form Validation**: Zod + React Hook Form

### Stripe Integration
- **Purpose**: $15/month subscription for Margin Pro with 14-day free trial
- **Pricing**: $15/month or $99/year
- **Integration**: Replit Stripe connector with stripe-replit-sync
- **Key Files**:
  - `server/stripeClient.ts` - Stripe credential management and StripeSync singleton
  - `server/webhookHandlers.ts` - Webhook processing
  - `server/seed-products.ts` - Script to create the Margin Access product/price in Stripe
- **Flow**:
  1. User clicks "Start Free Trial" on landing page
  2. POST /api/checkout creates Stripe Checkout session with 14-day trial
  3. User enters payment method on Stripe (not charged during trial)
  4. Redirect to /checkout-success verifies subscription status (trialing/active)
  5. User continues to login via Replit Auth
- **Endpoints**:
  - `POST /api/checkout` - Creates subscription checkout session with 14-day trial
  - `GET /api/checkout/verify?session_id=...` - Verifies subscription status (trialing/active/paid)
  - `POST /api/stripe/webhook` - Handles Stripe webhooks (registered before express.json())
  - `GET /api/stripe/config` - Returns publishable key for frontend

**Note**: For production, add user entitlement tracking to persist subscription status.

## New Features (Jan 2026)

### Sign-In for Existing Subscribers
- "Sign in" link added on landing page for returning users
- Points to /api/login which triggers Replit Auth flow

### Pricing History & Insights (/insights)
- Line chart showing pricing trends over time
- Stats cards: Average, Highest, Lowest prices and Win Rate
- Price growth percentage calculation (compares last 3 months to earlier projects)
- Motivational messaging like "You've increased your average project price by X% in 3 months"

### Project Tags & Filtering
- Add custom tags to projects (client type, industry, category)
- Filter dashboard by tag
- Tag-based analytics showing average prices per tag
- Example insight: "I charge an average of $X for e-commerce sites"

### Email Templates
- Three pre-written templates for each saved project:
  1. **Target Price Quote** - Standard quote at recommended price
  2. **Premium/Stretch Quote** - Higher price for rush or premium clients
  3. **Negotiation Response** - Counter-offer at walk-away price
- Copy-to-clipboard functionality
- Dynamically populated with project details

### "Did You Win It?" Tracker
- Track project outcomes: Won, Lost, or Pending
- Record final price when project is won
- Win rate by price range analytics:
  - Shows win rate across price brackets ($0-$1k, $1k-$3k, etc.)
  - Color-coded bars (green >70%, orange 40-70%, red <40%)
  - Guidance: "If winning 90%+, charge more. Under 40%, may be stretching too far."

## API Endpoints

### New Endpoints
- `PATCH /api/projects/:id/outcome` - Update project outcome (won/lost/pending) and final price
- `PATCH /api/projects/:id/tags` - Update project tags
- `GET /api/analytics/stats` - Get pricing analytics (avg, high, low, win rate, growth, tag stats)

## Database Schema Updates
Projects table now includes:
- `tags` - Text array for categorization
- `outcome` - pending/won/lost status
- `finalPrice` - Actual closing price when won
- `outcomeDate` - When outcome was recorded

New tables added:
- `market_rates` - Anonymized pricing data for market comparisons
- `user_settings` - User preferences including data sharing consent and referral codes
- `shareable_wins` - Shareable success stories
- `referrals` - Referral tracking

## Medium-Term Features (Jan 2026)

### Negotiation Scripts (/negotiation)
- Common objections with proven response scripts:
  - "That is too expensive"
  - "Can you do it for $X?"
  - "Your competitor is cheaper"
  - "I need to think about it"
  - "I need to get budget approved"
  - "We need this done by [unrealistic date]"
- Multiple response options per objection with copy-to-clipboard
- Tips for handling each objection type
- Categorized by type: Price, Negotiation, Comparison, Stalling, Authority, Timeline

### Client Red Flags Checker (/red-flags)
- Project risk assessment based on inputs:
  - Urgency level
  - Scope clarity
  - Client type
  - Budget flexibility
  - Decision maker access
  - Previous freelancer history
- Color-coded risk indicators (high/medium/low)
- Actionable recommendations for each red flag
- Examples: "High Scope Creep Risk", "Unrealistic Expectations", "Vague Requirements"

### Profitability Calculator (/profitability)
- Calculate effective hourly rate from project details
- Inputs: Project price, estimated hours, target hourly rate
- Track project-specific expenses
- Shows:
  - Net profit
  - Profit margin percentage
  - Comparison to target rate
  - Hours available at target rate
  - Overtime warnings
  - Price needed to hit target rate

### Proposal Builder (/proposal)
- Generate professional proposals from saved projects
- Three pricing tiers (Essential, Standard, Premium)
- Customizable deliverables per tier
- Auto-generated tier pricing (70%, 100%, 140% of base price)
- Timeline and payment terms selection
- Copy-to-clipboard proposal text

### Shareable Wins (/share-win)
- Celebrate pricing wins with shareable content
- Win types:
  - Rate increase over time
  - Landed a big project
  - Confidence boost (comparing projects)
  - Great win rate
- Social sharing to Twitter/LinkedIn
- "Priced with Margin" badge
- Stats display: projects won, win rate, average price, price growth

### Referral System (/referral)
- Unique referral codes and links per user
- Share via email, Twitter, or copy link
- Reward tiers:
  - 1 referral: 1 month premium free
  - 3 referrals: Exclusive negotiation script pack
  - 5 referrals: 1-on-1 pricing strategy call
  - 10 referrals: Lifetime premium access
- Progress tracking

## Branding
- Custom Margin "M" logo favicon
- SEO meta tags with description