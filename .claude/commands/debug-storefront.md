# Debug Storefront Issue

Systematic debugging for Next.js storefront issues.

## Input Required
- Issue description: $ARGUMENTS

## Debugging Steps

### 1. Check Dev Server
```bash
cd lume-next-storefront
yarn dev
```
- Watch for build errors
- Check terminal for server-side logs
- Note any TypeScript errors

### 2. Common Issues

#### Environment Variables
```bash
# Verify .env.local exists and has required vars
cat .env.local

# Required variables:
# MEDUSA_BACKEND_URL=http://localhost:9000
# NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_xxx
# NEXT_PUBLIC_BASE_URL=http://localhost:8000
```

#### API Connection Failed
```bash
# Test backend is reachable
curl http://localhost:9000/store/products \
  -H "x-publishable-api-key: YOUR_KEY"
```

Check CORS in backend:
```
STORE_CORS=http://localhost:8000
```

#### Hydration Mismatch
- Usually caused by client/server rendering differences
- Check for:
  - Date/time rendering
  - Browser-only APIs (window, localStorage)
  - Random values
  - Dynamic content without Suspense

Fix pattern:
```typescript
"use client"
import { useEffect, useState } from "react"

export function ClientOnlyComponent() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null // or skeleton

  return <div>Client content</div>
}
```

#### Server Component Data Fetching
Check data functions in `src/lib/data/`:
```typescript
// Add logging
export async function getData() {
  console.log("Fetching data...") // Shows in terminal

  try {
    const response = await sdk.store.endpoint()
    console.log("Response:", response)
    return response
  } catch (error) {
    console.error("Fetch error:", error)
    throw error
  }
}
```

#### Cache Issues
Force fresh data:
```bash
# Clear Next.js cache
rm -rf .next

# Restart dev server
yarn dev
```

Or in code:
```typescript
fetch(url, { cache: "no-store" })
// or
fetch(url, { next: { revalidate: 0 } })
```

### 3. Browser Debugging
- Open DevTools → Network tab
- Filter by "Fetch/XHR"
- Check request/response for API calls
- Look for CORS errors in Console

### 4. TypeScript Errors
```bash
# Run type check
yarn tsc --noEmit

# Check specific file
yarn tsc --noEmit src/path/to/file.tsx
```

### 5. Region/Country Routing
- Check middleware.ts for country detection
- Verify region exists in Medusa backend
- Test URL: http://localhost:8000/us/store

### 6. Component Rendering
Add debug output:
```typescript
export default async function Page({ params }: PageProps) {
  const resolvedParams = await params
  console.log("Page params:", resolvedParams)

  // ... rest of component
}
```

## Use Next.js DevTools MCP
If installed, use:
- `get_errors` - See all errors
- `get_page_metadata` - Check route info
- `get_logs` - View dev logs

## Context7 Usage
"Next.js 15 App Router debugging and error handling. use context7"

## When Stuck
1. Check Next.js docs: https://nextjs.org/docs
2. Check error boundaries are catching errors
3. Use React DevTools browser extension
4. Check Medusa storefront issues: https://github.com/medusajs/nextjs-starter-medusa/issues
