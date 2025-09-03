// Summarize the themes found within the post-it notes created on the canvas.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizePostItsInputSchema = z.object({
  postItTexts: z.array(z.string()).describe('An array of text content from the post-it notes.'),
});

export type SummarizePostItsInput = z.infer<typeof SummarizePostItsInputSchema>;

const SummarizePostItsOutputSchema = z.object({
  summary: z.string().describe('A summary of the themes found within the post-it notes.'),
});

export type SummarizePostItsOutput = z.infer<typeof SummarizePostItsOutputSchema>;

export async function summarizePostIts(input: SummarizePostItsInput): Promise<SummarizePostItsOutput> {
  return summarizePostItsFlow(input);
}

const summarizePostItsPrompt = ai.definePrompt({
  name: 'summarizePostItsPrompt',
  input: {schema: SummarizePostItsInputSchema},
  output: {schema: SummarizePostItsOutputSchema},
  prompt: `You are an expert at identifying common themes in text.

  Given the following list of texts from post-it notes, identify the key themes and provide a summary:

  {% each postItTexts %}
  - {{{this}}}
  {% endeach %}
  `,
});

const summarizePostItsFlow = ai.defineFlow(
  {
    name: 'summarizePostItsFlow',
    inputSchema: SummarizePostItsInputSchema,
    outputSchema: SummarizePostItsOutputSchema,
  },
  async input => {
    const {output} = await summarizePostItsPrompt(input);
    return output!;
  }
);
