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

type CippItem = z.infer<typeof schemaCIPP>

export const generateFn = createServerFn({
  method: 'POST',
})
  .inputValidator((data) => z.object({ docUrl: z.string().url() }).parse(data))
  .middleware([authMiddleware])
  .handler(async ({ data }) => {
    const { docUrl } = data

    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      throw new Error('Missing GOOGLE_GENERATIVE_AI_API_KEY')
    }

    try {
      const { object } = await generateObject({
        model: createGoogleGenerativeAI({
          apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
        })('gemini-2.5-flash'),
        schema: schemaCIPPArray,
        output: 'array',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `You are an expert evaluator specializing in the CIPP Evaluation Model (Context, Input, Process, Product).

Your task is to analyze the provided document and classify each sentence or meaningful paragraph into ONE CIPP category.

CIPP Categories:
- Context: background conditions, needs, problems, goals, target populations, environmental factors
- Input: resources, plans, strategies, personnel, budget, materials, time
- Process: implementation, activities, procedures, monitoring, execution
- Product: outcomes, results, impacts, effectiveness
- Neutral: statements with no clear CIPP relevance

Rules:
1. Preserve the original text EXACTLY as written.
2. Analyze sentence by sentence or meaningful paragraph.
3. Assign ONLY ONE category based on the dominant element.
4. If uncertain, choose Neutral.
5. Do NOT paraphrase, summarize, or interpret beyond classification.

Begin analysis of the following document:`,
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

      // Validate the LLM output against the Zod schema.
      const parsed = schemaCIPPArray.safeParse(object)
      if (!parsed.success) {
        throw new Error(
          `LLM returned unexpected format: ${parsed.error.message}`
        )
      }
      const llmResult: CippItem[] = parsed.data

      const annotateResult = await annotateGenFn({
        data: {
          cippComponents: llmResult,
          docUrl,
        },
      })

      return {
        llmResult,
        annotateResult,
      }
    } catch (err) {
      throw new Error(`CIPP generation failed: ${(err as Error).message}`)
    }
  })
