/**
 * Extra reading and links shown beside a lesson's video (the "Resources" card).
 * Empty for now: add `{ title, url, by }` under a concept id, or later load community-submitted links here.
 * Only https links are ever shown.
 */
export interface Resource { title: string; url: string; by?: string }

export const RESOURCES: Readonly<Record<string, readonly Resource[]>> = {};

export const resourcesFor = (conceptId: string): Resource[] =>
  (RESOURCES[conceptId] ?? []).filter((r) => /^https:\/\//.test(r.url));
