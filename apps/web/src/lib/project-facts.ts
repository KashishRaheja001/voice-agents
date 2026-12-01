// Turns a workspace's listed properties into the plain-text facts the voice agent may
// state ({{project_facts}} in the agent prompt). Pure, no I/O. Only list facts the
// customer has signed off (see customers/README.md).

export type PropertyFacts = {
  project_name: string;
  builder?: string | null;
  location: string;
  description?: string | null;
  price_range?: string | null;
  configurations?: string | null;
  amenities?: string | null;
};

export const MAX_PROJECTS_IN_PROMPT = 5;
const MAX_FIELD_CHARS = 240;

const clip = (s: string) => (s.length > MAX_FIELD_CHARS ? `${s.slice(0, MAX_FIELD_CHARS - 1)}…` : s);

export function formatProjectFacts(properties: PropertyFacts[]): string {
  return properties
    .slice(0, MAX_PROJECTS_IN_PROMPT)
    .map((p) => {
      const parts = [
        `${p.project_name}${p.builder ? ` by ${p.builder}` : ""}, ${p.location}`,
        p.configurations ? `Configurations: ${p.configurations}` : null,
        p.price_range ? `Price: ${p.price_range}` : null,
        p.amenities ? `Amenities: ${p.amenities}` : null,
        p.description ? p.description : null,
      ].filter((x): x is string => Boolean(x));
      return `- ${clip(parts.join(". "))}`;
    })
    .join("\n");
}
