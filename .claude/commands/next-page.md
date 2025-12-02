# Create Next.js Storefront Page

Create a new page in the Next.js 15 storefront with App Router patterns.

## Input Required
- Page path: $ARGUMENTS (e.g., "wishlist", "brands/[brand]")

## Steps

1. **Create route structure** in `lume-next-storefront/src/app/[countryCode]/(main)/[path]/`:
   ```
   [path]/
   ├── page.tsx          # Page component
   ├── loading.tsx       # Loading UI (optional)
   └── error.tsx         # Error boundary (optional)
   ```

2. **Create Server Component page**:
   ```typescript
   import { Metadata } from "next"
   import { notFound } from "next/navigation"
   import { getRegion } from "@lib/data/regions"
   // Import template and data functions

   interface PageProps {
     params: Promise<{
       countryCode: string
       // Add other params
     }>
   }

   export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
     const { countryCode } = await params
     return {
       title: "Page Title | LUME SHOP",
       description: "Page description",
     }
   }

   export default async function PageName({ params }: PageProps) {
     const { countryCode } = await params
     const region = await getRegion(countryCode)

     if (!region) {
       notFound()
     }

     // Fetch data
     // const data = await getData(region.id)

     return (
       <div className="content-container py-6">
         {/* Page content or template */}
       </div>
     )
   }
   ```

3. **Create loading state** (recommended):
   ```typescript
   // loading.tsx
   import SkeletonComponent from "@modules/skeletons/components/skeleton-component"

   export default function Loading() {
     return <SkeletonComponent />
   }
   ```

4. **Create error boundary** (recommended):
   ```typescript
   // error.tsx
   "use client"

   interface ErrorProps {
     error: Error & { digest?: string }
     reset: () => void
   }

   export default function Error({ error, reset }: ErrorProps) {
     return (
       <div className="flex flex-col items-center justify-center min-h-[400px]">
         <h2>Something went wrong!</h2>
         <button onClick={reset}>Try again</button>
       </div>
     )
   }
   ```

5. **Create template component** in `src/modules/[feature]/templates/`:
   - Keep page.tsx thin, move logic to templates
   - Templates can be reused across pages

## Dynamic Routes
- Single param: `[handle]/page.tsx`
- Catch-all: `[...slug]/page.tsx`
- Optional catch-all: `[[...slug]]/page.tsx`

## Context7 Usage
"Next.js 15 App Router page patterns and metadata. use context7"
