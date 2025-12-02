# Create Medusa Module

Create a new Medusa v2 custom module with the following structure:

## Input Required
- Module name: $ARGUMENTS (or ask if not provided)

## Steps

1. **Create module directory structure** in `lume-medusa-backend/src/modules/[name]/`:
   ```
   [name]/
   ├── models/
   │   └── [name].ts
   ├── service.ts
   ├── index.ts
   └── __tests__/
       └── [name].spec.ts
   ```

2. **Create the model** using Medusa's model.define():
   ```typescript
   import { model } from "@medusajs/framework/utils"

   const [Name] = model.define("[name]", {
     id: model.id().primaryKey(),
     // Add fields based on requirements
     created_at: model.dateTime(),
     updated_at: model.dateTime(),
   })

   export default [Name]
   ```

3. **Create the service** extending MedusaService:
   ```typescript
   import { MedusaService } from "@medusajs/framework/utils"
   import [Name] from "./models/[name]"

   class [Name]Service extends MedusaService({
     [Name],
   }) {}

   export default [Name]Service
   ```

4. **Create module index**:
   ```typescript
   import { Module } from "@medusajs/framework/utils"
   import [Name]Service from "./service"

   export const [NAME]_MODULE = "[name]"

   export default Module([NAME]_MODULE, {
     service: [Name]Service,
   })
   ```

5. **Register in medusa-config.ts** if needed

## Context7 Usage
If documentation is needed: "Medusa v2 custom module patterns. use context7"

## After Creation
- Run migrations: `cd lume-medusa-backend && yarn medusa db:generate && yarn medusa db:migrate`
- Test the module
