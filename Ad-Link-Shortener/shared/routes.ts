
import { z } from "zod";
import { insertLinkSchema, links } from "./schema";

export const api = {
  links: {
    create: {
      method: "POST",
      path: "/api/links",
      input: z.object({
        originalUrl: z.string().url(),
      }),
      responses: {
        201: z.custom<typeof links.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
    get: {
      method: "GET",
      path: "/api/links/:code",
      responses: {
        200: z.custom<typeof links.$inferSelect>(),
        404: z.object({ message: z.string() }),
      },
    },
    apiCreate: {
      method: "POST",
      path: "/api/v1/shorten",
      input: z.object({
        url: z.string().url(),
        api_key: z.string(),
      }),
      responses: {
        200: z.object({
          success: z.boolean(),
          short_url: z.string(),
          code: z.string(),
          original_url: z.string(),
        }),
        401: z.object({ success: z.boolean(), error: z.string() }),
        400: z.object({ success: z.boolean(), error: z.string() }),
      },
    },
  },
};
