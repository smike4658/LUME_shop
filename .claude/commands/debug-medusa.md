# Debug Medusa Issue

Systematic debugging for Medusa backend issues.

## Input Required
- Issue description: $ARGUMENTS

## Debugging Steps

### 1. Check Server Status
```bash
cd lume-medusa-backend
yarn dev
```
- Look for startup errors
- Verify database connection
- Check Redis connection

### 2. Common Issues

#### Database Connection
```bash
# Check PostgreSQL is running
pg_isready -h localhost -p 5432

# Verify DATABASE_URL in .env
echo $DATABASE_URL
```

#### Migration Issues
```bash
# Generate migrations
yarn medusa db:generate

# Run migrations
yarn medusa db:migrate

# Sync links (for module relationships)
yarn medusa db:sync-links
```

#### Module Not Found
- Check module is exported in `src/modules/[name]/index.ts`
- Verify module is registered in `medusa-config.ts` (if custom)
- Ensure proper import paths

#### API Route Not Working
1. Check route file location matches URL path
2. Verify exports are named correctly (GET, POST, etc.)
3. Check middleware configuration
4. Test with curl:
```bash
curl -X GET http://localhost:9000/store/your-route \
  -H "x-publishable-api-key: YOUR_KEY"
```

### 3. Logging

Add logging to track issues:
```typescript
import { Logger } from "@medusajs/framework/types"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const logger = req.scope.resolve<Logger>("logger")

  logger.info("Route called", { params: req.params })
  logger.error("Something failed", { error })
  logger.debug("Debug info", { data })
}
```

### 4. Query Database
Use the postgres-mcp to query directly:
```sql
-- Check product data
SELECT * FROM product WHERE id = 'prod_xxx';

-- Check recent errors in jobs
SELECT * FROM workflow_execution
WHERE status = 'failed'
ORDER BY created_at DESC
LIMIT 10;
```

### 5. Check Medusa Admin
- Open http://localhost:9000/app
- Verify data appears correctly
- Check for error notifications

### 6. API Testing
```bash
# Store API (public)
curl http://localhost:9000/store/products \
  -H "x-publishable-api-key: pk_xxx"

# Admin API (authenticated)
curl http://localhost:9000/admin/products \
  -H "Authorization: Bearer TOKEN"
```

## Context7 Usage
"Medusa v2 debugging and logging patterns. use context7"

## When Stuck
1. Check Medusa Discord for similar issues
2. Search GitHub issues: https://github.com/medusajs/medusa/issues
3. Review Medusa docs: https://docs.medusajs.com/
