import authMiddleware from '@/middleware/auth-middleware'
import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { createServerFn } from '@tanstack/react-start'
import { generateObject } from 'ai'
import { z } from 'zod'
import { annotateGenFn } from './annotate-gen-fn'

export const schemaCIPP = z.object({
  text: z.string().describe('Exact sentence or paragraph from the document'),
  category: z
    .enum(['Context', 'Input', 'Process', 'Product', 'Neutral'])
    .describe('CIPP category classification'),
})

export const schemaCIPPArray = z.array(schemaCIPP)

export const generateFn = createServerFn({
  method: 'POST',
})
  .inputValidator((data: { docUrl: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ data }) => {
    const { docUrl } = data

    const { object } = await generateObject({
      model: createGoogleGenerativeAI({
        apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
      })('gemini-2.5-flash'),
      schema: schemaCIPP,
      output: 'array',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `# CIPP Document Analysis Task

You are an expert evaluator specializing in the CIPP Evaluation Model (Context, Input, Process, Product). Your task is to analyze a document and classify each sentence or meaningful paragraph according to the CIPP framework.

## CIPP Framework Definitions

**Context**
Statements describing the environment, background conditions, needs, problems, goals, target populations, or situational factors that justify or frame an intervention.

**Input**
Statements describing resources, plans, strategies, budgets, personnel, materials, timelines, or designs intended to address identified needs.

**Process**
Statements describing implementation, activities, procedures, delivery methods, monitoring, participation, or operational adjustments during execution.

**Product**
Statements describing outcomes, results, impacts, effectiveness, benefits, unintended effects, or evidence of success or failure.

**Neutral**
Statements that do not clearly fit any CIPP category, such as structural descriptions, generic transitions, or administrative text without evaluative meaning.

## Instructions

1. Read the provided document carefully.
2. Identify each sentence or cohesive paragraph with meaningful content.
3. Return the EXACT text as it appears in the document.
4. Classify each unit into one CIPP category based on the DOMINANT element.
5. If classification is uncertain, choose "Neutral".
6. Maintain original punctuation, capitalization, and wording.
7. If a sentence spans a page break, split it at the page boundary and treat each fragment separately.

## Examples

**Context Example**
"The region has experienced a significant shortage of qualified science teachers over the past decade."
Category: Context

**Input Example**
"The initiative allocated $250,000 and recruited five subject-matter experts."
Category: Input

**Process Example**
"Workshops were conducted weekly to train participating teachers."
Category: Process

**Product Example**
"Student science test scores increased by 18% after program completion."
Category: Product

**Neutral Example**
"This report is divided into four chapters."
Category: Neutral

Analyze the provided document and identify all CIPP components.`,
            },
            {
              type: 'file',
              mediaType: 'application/pdf',
              data: docUrl,
            },
          ],
        },
      ],
    })

    const annotateResult = await annotateGenFn({
      data: {
        cippComponents: object,
        docUrl,
      },
    })

    return {
      llmResult: object,
      annotateResult,
    }
  })

export default generateFn
