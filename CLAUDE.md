# LUME SHOP - Claude Code Instructions

## Project Overview
This is a headless e-commerce monorepo using **Medusa.js v2** (backend) and **Next.js 15** (storefront).

## Architecture

### Monorepo Structure
```
/lume-medusa-backend    # Medusa v2.11.3 API & Admin
/lume-next-storefront   # Next.js 15.3.1 App Router storefront
```

### Backend (Medusa v2)
- **Framework**: Medusa.js 2.11.3
- **Database**: PostgreSQL
- **Cache**: Redis
- **Port**: 9000

### Frontend (Next.js 15)
- **Framework**: Next.js 15.3.1 with App Router
- **React**: 19.0.0-rc (pre-release)
- **Styling**: Tailwind CSS 3.0.23 + @medusajs/ui
- **Port**: 8000

---

## Code Standards

### TypeScript Rules
- **NEVER use `any` type** - always create proper interfaces
- Use `HttpTypes` from `@medusajs/types` for Medusa types
- Enable strict mode in all TypeScript configurations

### Import Path Aliases (Frontend)
```typescript
@lib/*     → src/lib/*
@modules/* → src/modules/*
@pages/*   → src/pages/*
```

### Component Patterns
- **Server Components by default** - only use `"use client"` when necessary
- **Server Actions** for mutations - use `"use server"` directive
- **Data fetching** in `src/lib/data/` with caching strategies

---

## Medusa Backend Patterns

### API Routes
Location: `src/api/[scope]/[path]/route.ts`

```typescript
import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve("serviceName")
  // ... implementation
  res.json({ data })
}
```

### Custom Modules
Location: `src/modules/[module-name]/`

Structure:
```
modules/
├── [name]/
│   ├── models/          # Database models using model.define()
│   ├── service.ts       # Service extending MedusaService
│   ├── index.ts         # Module definition
│   └── __tests__/       # Tests
```

### Workflows
Use Medusa workflows for multi-step business processes:
```typescript
import { createWorkflow, createStep } from "@medusajs/framework/workflows-sdk"
```

### Subscribers
For event-driven logic:
```typescript
import { SubscriberArgs, type SubscriberConfig } from "@medusajs/framework"
```

---

## Next.js Storefront Patterns

### Route Structure
```
app/
├── [countryCode]/           # Multi-region support
│   ├── (checkout)/          # Checkout route group
│   │   └── checkout/
│   ├── (main)/              # Main storefront routes
│   │   ├── account/         # Customer account (parallel routes)
│   │   ├── products/[handle]/
│   │   ├── collections/[handle]/
│   │   ├── categories/[...category]/
│   │   ├── cart/
│   │   └── store/
```

### Data Fetching Pattern
```typescript
// src/lib/data/products.ts
"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"

export async function getProductByHandle(handle: string, regionId: string) {
  return sdk.store.product.list({
    handle,
    region_id: regionId,
    // ... options
  })
}
```

### Caching Strategy
- `cache: "force-cache"` + `revalidate: 3600` for regions/static data
- `cache: "no-store"` for dynamic product data
- Use `revalidatePath()` or `revalidateTag()` for on-demand revalidation

### Module Organization
```
modules/
├── [feature]/
│   ├── components/     # Feature-specific components
│   ├── templates/      # Page templates
│   └── actions.ts      # Server Actions
├── common/             # Shared components
```

---

## File Naming Conventions
- **Components**: PascalCase (`ProductPreview.tsx`)
- **Utilities/hooks**: camelCase (`getProductPrice.ts`, `useToggleState.tsx`)
- **Route files**: lowercase (`page.tsx`, `layout.tsx`, `route.ts`)

---

## Environment Variables

### Backend (.env)
```
DATABASE_URL=           # PostgreSQL connection
REDIS_URL=              # Redis connection
JWT_SECRET=             # JWT signing secret
COOKIE_SECRET=          # Cookie encryption
STORE_CORS=             # Storefront URL
ADMIN_CORS=             # Admin URLs
```

### Frontend (.env.local)
```
MEDUSA_BACKEND_URL=     # Backend URL (default: http://localhost:9000)
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=  # API key
NEXT_PUBLIC_BASE_URL=   # Storefront URL
NEXT_PUBLIC_DEFAULT_REGION=  # Default region code
NEXT_PUBLIC_STRIPE_KEY= # Stripe public key
```

---

## Testing

### Backend Tests
```bash
cd lume-medusa-backend
yarn test:unit              # Unit tests
yarn test:integration:http  # API route tests
yarn test:integration:modules  # Module tests
```

### Test Patterns
- Unit tests: `**/__tests__/**/*.unit.spec.ts`
- Integration: `**/__tests__/**/*.spec.ts`

---

## Common Tasks

### Adding a New Product Feature
1. Backend: Create/extend module in `lume-medusa-backend/src/modules/`
2. Backend: Add API routes in `src/api/store/` or `src/api/admin/`
3. Frontend: Add data function in `lume-next-storefront/src/lib/data/`
4. Frontend: Create components in `src/modules/products/`

### Adding a New Page
1. Create route in `src/app/[countryCode]/(main)/[route]/page.tsx`
2. Create template in `src/modules/[feature]/templates/`
3. Add Server Actions if needed in `actions.ts`

### Modifying Checkout Flow
1. Check existing flow in `src/modules/checkout/`
2. Modify templates in `templates/checkout-form/`
3. Update Server Actions in `src/lib/data/cart.ts` or `src/lib/data/payment.ts`

---

## UI Components

### Available Libraries
- **@medusajs/ui** - Primary component library (buttons, inputs, etc.)
- **Headless UI** - Accessible primitives (Combobox, Dialog, etc.)
- **Radix UI** - Low-level primitives (Accordion)

### Tailwind Configuration
- Custom colors: primary (black), secondary (white), accent, grey scale
- Custom breakpoints: 2xsmall → 2xlarge
- Font variables: `--font-inter` (body), `--font-outfit` (display)

---

## Debugging

### Backend Logs
```bash
cd lume-medusa-backend && yarn dev
# Logs appear in terminal
```

### Frontend Debugging
- Check browser Network tab for API calls
- Use `console.log` in Server Components (appears in terminal)
- Use `console.log` in Client Components (appears in browser)

---

## DO NOT
- Use `any` type - create interfaces instead
- Skip TypeScript strict mode
- Put business logic in components - use Server Actions
- Hardcode region/country codes - use dynamic routing
- Ignore Medusa's modular architecture - extend properly
- Use client-side data fetching for initial loads - use Server Components
