
'use server';
/**
 * @fileOverview A flow that organizes post-it notes by semantic similarity.
 *
 * - organizeBySimilarity - A function that takes a list of notes and returns them in a semantically sorted order.
 * - OrganizeBySimilarityInput - The input type for the organizeBySimilarity function.
 * - OrganizeBySimilarityOutput - The return type for the organizeBySimilarity function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {PostItType} from '@/lib/types';


const PostItSchema = z.object({
  id: z.string(),
  text: z.string(),
  audioUrl: z.string(),
  color: z.string(),
  x: z.number(),
  y: z.number(),
  initialX: z.number(),
  initialY: z.number(),
});

const OrganizeBySimilarityInputSchema = z.object({
  notes: z.array(PostItSchema).describe('An array of post-it note objects to be organized.'),
});

export type OrganizeBySimilarityInput = z.infer<typeof OrganizeBySimilarityInputSchema>;

const OrganizeBySimilarityOutputSchema = z.object({
  orderedNotes: z.array(z.string()).describe('An array of post-it note IDs in a semantically sorted order.'),
});

export type OrganizeBySimilarityOutput = z.infer<typeof OrganizeBySimilarityOutputSchema>;

export async function organizeBySimilarity(input: OrganizeBySimilarityInput): Promise<OrganizeBySimilarityOutput> {
  return organizeBySimilarityFlow(input);
}

const organizeBySimilarityPrompt = ai.definePrompt({
  name: 'organizeBySimilarityPrompt',
  input: {schema: OrganizeBySimilarityInputSchema},
  output: {schema: OrganizeBySimilarityOutputSchema},
  prompt: `You are an expert at organizing information. Given the following list of post-it notes, please reorder them based on their semantic similarity. Group notes with similar topics or themes together.

  Return only an array of the note IDs in the new, sorted order.

  Notes:
  {{#each notes}}
  - ID: {{id}}, Text: "{{text}}"
  {{/each}}
  `,
});

const organizeBySimilarityFlow = ai.defineFlow(
  {
    name: 'organizeBySimilarityFlow',
    inputSchema: OrganizeBySimilarityInputSchema,
    outputSchema: OrganizeBySimilarityOutputSchema,
  },
  async input => {
    const {output} = await organizeBySimilarityPrompt(input);
    return output!;
  }
);

    
