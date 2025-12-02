# Create Medusa API Route

Create a new Medusa v2 API route.

## Input Required
- Route path: $ARGUMENTS (e.g., "store/wishlist" or "admin/analytics")

## Route Types
- `store/*` - Public storefront routes (requires publishable API key)
- `admin/*` - Admin routes (requires authentication)

## Steps

1. **Determine route location** based on path:
   - Store route: `lume-medusa-backend/src/api/store/[path]/route.ts`
   - Admin route: `lume-medusa-backend/src/api/admin/[path]/route.ts`

2. **Create route file** with appropriate methods:

   ```typescript
   import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

   // Define request/response types - NO any!
   interface RouteRequestBody {
     // Define expected body fields
   }

   interface RouteResponse {
     // Define response shape
   }

   export async function GET(
     req: MedusaRequest,
     res: MedusaResponse<RouteResponse>
   ) {
     // Access services via container
     // const service = req.scope.resolve("serviceName")

     res.json({ /* response */ })
   }

   export async function POST(
     req: MedusaRequest<RouteRequestBody>,
     res: MedusaResponse<RouteResponse>
   ) {
     const body = req.body
     // Implementation
     res.json({ /* response */ })
   }
   ```

3. **For protected routes**, add middleware in `src/api/middlewares.ts`:
   ```typescript
   import { defineMiddlewares } from "@medusajs/framework/http"
   import { authenticate } from "@medusajs/framework/http"

   export default defineMiddlewares({
     routes: [
       {
         matcher: "/admin/your-route",
         middlewares: [authenticate("user", ["admin"])],
       },
     ],
   })
   ```

4. **Add corresponding frontend data function** if this is a store route

## Available HTTP Methods
- GET, POST, PUT, PATCH, DELETE

## Context7 Usage
"Medusa v2 API route patterns and authentication. use context7"
