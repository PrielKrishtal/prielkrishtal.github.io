import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const text = z.string().min(1);

const node = z.strictObject({
  id: text,
  label: text,
  detail: text,
  external: z.boolean().default(false),
  detached: z.boolean().default(false),
});

const column = node.extend({
  above: node.optional(),
  below: node.optional(),
});

const step = z.strictObject({
  node: text,
  state: text.optional(),
  end: z.literal('fail').optional(),
  mark: z.literal('retry').optional(),
});

const diagram = z
  .object({
    caption: text,
    boundaries: z
      .array(
        z.strictObject({
          label: text,
          note: text.optional(),
          from: z.number().int().nonnegative(),
          to: z.number().int().nonnegative(),
        }),
      )
      .min(1),
    columns: z.array(column).min(2),
    states: z.array(text).optional(),
    paths: z.array(z.strictObject({ id: text, label: text, note: text, steps: z.array(step).min(2) })).min(1),
  })
  .superRefine((value, ctx) => {
    const ids = new Set(value.columns.flatMap((col) => [col.id, col.above?.id, col.below?.id].filter(Boolean)));
    for (const path of value.paths) {
      for (const { node: id, state } of path.steps) {
        if (!ids.has(id)) ctx.addIssue({ code: 'custom', message: `Path "${path.id}" references unknown node "${id}"` });
        if (state && !value.states?.includes(state)) {
          ctx.addIssue({ code: 'custom', message: `Path "${path.id}" uses unknown state "${state}"` });
        }
      }
    }
    let previousEnd = -1;
    for (const { label, from, to } of value.boundaries) {
      if (from <= previousEnd || from > to || to >= value.columns.length) {
        ctx.addIssue({ code: 'custom', message: `Boundary "${label}" overlaps another or is outside the columns` });
      }
      previousEnd = to;
    }
  });

const pixels = z.number().int().nonnegative();

const image = z.strictObject({
  file: text,
  alt: text,
  caption: text,
  shape: z.enum(['phone', 'photo', 'app']),
  narrowCrop: z.strictObject({ x: pixels, y: pixels, width: pixels.min(1), height: pixels.min(1) }).optional(),
});

const projects = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/projects' }),
  schema: z.strictObject({
    name: text,
    order: z.number().int().nonnegative(),
    status: z.enum(['Live 24/7', 'Deployed']),
    summary: text,
    stack: z.array(text).min(1),
    repo: z.url(),
    demo: z.strictObject({ url: z.url(), note: text }).optional(),
    images: z.array(image).min(1).max(2),
    numbers: z.array(z.strictObject({ value: text, label: text })).min(2).max(3),
    engineeringNote: z.strictObject({ problem: text, fix: text }),
    diagram,
  }),
});

export const collections = { projects };
