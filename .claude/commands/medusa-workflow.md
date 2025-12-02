# Create Medusa Workflow

Create a Medusa v2 workflow for multi-step business processes.

## Input Required
- Workflow purpose: $ARGUMENTS

## When to Use Workflows
- Multi-step operations that need transaction handling
- Operations that should be reversible (compensation)
- Complex business logic spanning multiple services

## Steps

1. **Create workflow file** in `lume-medusa-backend/src/workflows/[name]/`:
   ```
   [name]/
   ├── index.ts           # Main workflow definition
   └── steps/
       ├── step-one.ts
       ├── step-two.ts
       └── index.ts        # Re-exports
   ```

2. **Create individual steps**:
   ```typescript
   // steps/step-one.ts
   import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

   interface StepInput {
     // Input type
   }

   interface StepOutput {
     // Output type
   }

   export const stepOneStep = createStep(
     "step-one",
     async (input: StepInput, { container }): Promise<StepResponse<StepOutput>> => {
       // Access services
       const service = container.resolve("serviceName")

       // Perform operation
       const result = await service.doSomething(input)

       return new StepResponse(result, result.id) // Second param for compensation
     },
     // Compensation function (rollback)
     async (compensationInput, { container }) => {
       const service = container.resolve("serviceName")
       await service.undoSomething(compensationInput)
     }
   )
   ```

3. **Create main workflow**:
   ```typescript
   // index.ts
   import {
     createWorkflow,
     WorkflowResponse
   } from "@medusajs/framework/workflows-sdk"
   import { stepOneStep } from "./steps/step-one"
   import { stepTwoStep } from "./steps/step-two"

   interface WorkflowInput {
     // Workflow input type
   }

   interface WorkflowOutput {
     // Workflow output type
   }

   export const myWorkflow = createWorkflow(
     "my-workflow",
     (input: WorkflowInput): WorkflowResponse<WorkflowOutput> => {
       // Execute steps
       const stepOneResult = stepOneStep(input)

       // Chain steps with results
       const stepTwoResult = stepTwoStep({
         ...input,
         fromStepOne: stepOneResult,
       })

       return new WorkflowResponse(stepTwoResult)
     }
   )
   ```

4. **Execute workflow** (from API route or subscriber):
   ```typescript
   import { myWorkflow } from "../workflows/my-workflow"

   // In API route
   export async function POST(req: MedusaRequest, res: MedusaResponse) {
     const { result } = await myWorkflow(req.scope).run({
       input: req.body,
     })

     res.json(result)
   }

   // In subscriber
   export default async function handleEvent({
     event,
     container
   }: SubscriberArgs) {
     await myWorkflow(container).run({
       input: event.data,
     })
   }
   ```

## Workflow Patterns
- **Parallel steps**: Use `parallelize()` for independent steps
- **Conditional steps**: Use `when()` for conditional execution
- **Hooks**: Use `createHook()` for extensibility points

## Context7 Usage
"Medusa v2 workflows SDK patterns and compensation. use context7"
