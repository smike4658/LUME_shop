# Create Server Action

Create a Next.js 15 Server Action for data mutations.

## Input Required
- Action name/purpose: $ARGUMENTS

## Steps

1. **Determine location**:
   - Feature-specific: `src/modules/[feature]/actions.ts`
   - Shared data operations: `src/lib/data/[resource].ts`

2. **Create Server Action**:
   ```typescript
   "use server"

   import { sdk } from "@lib/config"
   import { revalidatePath, revalidateTag } from "next/cache"
   import { cookies } from "next/headers"
   import { HttpTypes } from "@medusajs/types"

   // Define types - NO any!
   interface ActionInput {
     // Input parameters
   }

   interface ActionResult {
     success: boolean
     data?: SomeType
     error?: string
   }

   export async function actionName(input: ActionInput): Promise<ActionResult> {
     try {
       // Get auth token if needed
       const cookieStore = await cookies()
       const token = cookieStore.get("_medusa_jwt")?.value

       // Call Medusa API
       const response = await sdk.store.someEndpoint({
         // ... params
       })

       // Revalidate cache
       revalidatePath("/some/path")
       // or
       revalidateTag("tag-name")

       return { success: true, data: response }
     } catch (error) {
       console.error("Action failed:", error)
       return {
         success: false,
         error: error instanceof Error ? error.message : "Unknown error"
       }
     }
   }
   ```

3. **Use in Client Component**:
   ```typescript
   "use client"

   import { actionName } from "./actions"
   import { useTransition } from "react"

   export function MyComponent() {
     const [isPending, startTransition] = useTransition()

     const handleAction = () => {
       startTransition(async () => {
         const result = await actionName({ /* input */ })
         if (result.success) {
           // Handle success
         } else {
           // Handle error
         }
       })
     }

     return (
       <button onClick={handleAction} disabled={isPending}>
         {isPending ? "Loading..." : "Submit"}
       </button>
     )
   }
   ```

4. **Use with Form**:
   ```typescript
   "use client"

   import { useActionState } from "react"
   import { actionName } from "./actions"

   export function MyForm() {
     const [state, formAction, isPending] = useActionState(
       actionName,
       { success: false }
     )

     return (
       <form action={formAction}>
         {/* form fields */}
         <button type="submit" disabled={isPending}>
           Submit
         </button>
       </form>
     )
   }
   ```

## Cache Revalidation Strategies
- `revalidatePath("/path")` - Revalidate specific path
- `revalidateTag("tag")` - Revalidate by cache tag
- Return data directly for optimistic updates

## Context7 Usage
"Next.js 15 Server Actions and form handling. use context7"
