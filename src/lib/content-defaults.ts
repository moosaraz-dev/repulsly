// Defaults for optional CMS fields, so a blank field never empties the page.

export const HOW_IT_WORKS_HEADING = 'Post once. We handle the rest.';

export type Step = { title: string; body: string };

export function withHowItWorksDefaults(data: { heading?: string; steps: Step[]; loop?: string }) {
  return {
    heading: data.heading?.trim() ? data.heading : HOW_IT_WORKS_HEADING,
    steps: data.steps,
    loop: data.loop?.trim() ?? '',
  };
}
