// The one place that says which reader purpose (a Diátaxis quadrant) each page type serves.
// check-bundle takes its type vocabulary from here, and the site builds its by-purpose lists from it,
// so a type cannot exist without a purpose. This file must import nothing: the site reads it too.
// How to choose a purpose for a new type: bundle/en/meta/tone-of-voice.md, "Which purpose a page serves".

/** In the order the site shows them. The ids are also the URL segments of the lists. */
export const PURPOSES = ['tutorial', 'how-to', 'reference', 'explanation'];

export const PURPOSE_OF_TYPE = {
  Overview: 'explanation',
  Concept: 'explanation',
  Practice: 'how-to',
  Pitfall: 'explanation',
  Comparison: 'explanation',
  Playbook: 'tutorial',
  Reference: 'reference',
  Policy: 'reference',
};

export const TYPES = Object.keys(PURPOSE_OF_TYPE);
