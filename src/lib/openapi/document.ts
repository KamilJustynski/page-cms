import { createDocument } from "zod-openapi";
import {
  pageSchema,
  createPageSchema,
  problemSchema,
  pageParamsSchema,
  updatePageSchema,
  reorderPagesSchema,
} from "@/lib/validation/page";
import {
  blockParamsSchema,
  blockSchema,
  createBlockSchema,
  reorderBlocksSchema,
  updateBlockSchema,
} from "@/lib/validation/block";
import {
  createSiteSchema,
  photoSchema,
  siteParamsSchema,
  siteSchema,
  updateSiteSchema,
} from "@/lib/validation/site";
import * as z from "zod";

export const openApiDocument = createDocument({
  openapi: "3.1.0",
  info: {
    title: "Page CMS API",
    version: "1.0.0",
    description: "REST API for managing CMS pages.",
  },
  servers: [{ url: "http://localhost:4000" }],
  components: {
    securitySchemes: {
      sessionCookie: {
        type: "apiKey",
        in: "cookie",
        name: "authjs.session-token",
        description: "Session cookie set after signing in at /login",
      },
    },
  },
  paths: {
    "/api/v1/sites": {
      post: {
        summary: "Create a site (administrator only)",
        security: [{ sessionCookie: [] }],
        requestBody: {
          content: { "application/json": { schema: createSiteSchema } },
        },
        responses: {
          "201": {
            description: "Site created",
            content: { "application/json": { schema: siteSchema } },
          },
          "400": {
            description: "Invalid JSON or validation failed",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "401": {
            description: "Unauthorized",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "403": {
            description: "Only an administrator can do this",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "500": {
            description: "Unexpected server error",
            content: { "application/problem+json": { schema: problemSchema } },
          },
        },
      },
    },
    "/api/v1/sites/{siteId}": {
      patch: {
        summary:
          "Update site settings (only an administrator can change the name and slug)",
        security: [{ sessionCookie: [] }],
        requestParams: { path: siteParamsSchema },
        requestBody: {
          content: { "application/json": { schema: updateSiteSchema } },
        },
        responses: {
          "200": {
            description: "Site updated",
            content: { "application/json": { schema: siteSchema } },
          },
          "400": {
            description: "Invalid site id, invalid JSON or validation failed",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "401": {
            description: "Unauthorized",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "403": {
            description: "Only an administrator can do this",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "404": {
            description: "No accessible site with this id",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "409": {
            description: "Another site already uses this slug",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "500": {
            description: "Unexpected server error",
            content: { "application/problem+json": { schema: problemSchema } },
          },
        },
      },
    },
    "/api/v1/sites/{siteId}/logo": {
      put: {
        summary: "Upload or replace the logo",
        security: [{ sessionCookie: [] }],
        requestParams: { path: siteParamsSchema },
        requestBody: {
          description: "The raw image file, up to 2 MB",
          content: { "image/png": {}, "image/jpeg": {}, "image/webp": {} },
        },
        responses: {
          "200": {
            description: "Logo saved",
            content: { "application/json": { schema: siteSchema } },
          },
          "400": {
            description: "Invalid site id",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "401": {
            description: "Unauthorized",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "404": {
            description: "No accessible site with this id",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "500": {
            description: "Unexpected server error",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "413": {
            description: "The file is larger than 2 MB",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "415": {
            description: "The file is not a PNG, JPEG or WebP image",
            content: { "application/problem+json": { schema: problemSchema } },
          },
        },
      },
      delete: {
        summary: "Delete the logo",
        security: [{ sessionCookie: [] }],
        requestParams: { path: siteParamsSchema },
        responses: {
          "200": {
            description: "Logo deleted",
            content: { "application/json": { schema: siteSchema } },
          },
          "400": {
            description: "Invalid site id",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "401": {
            description: "Unauthorized",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "404": {
            description: "No accessible site with this id",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "500": {
            description: "Unexpected server error",
            content: { "application/problem+json": { schema: problemSchema } },
          },
        },
      },
    },
    "/api/v1/sites/{siteId}/photos": {
      post: {
        summary: "Upload a photo for a block",
        description:
          "Shrinks the photo to at most 2400 px and stores it as WebP. Put the returned url in the `image` field of a hero block.",
        security: [{ sessionCookie: [] }],
        requestParams: { path: siteParamsSchema },
        requestBody: {
          description: "The raw image file, up to 10 MB",
          content: { "image/png": {}, "image/jpeg": {}, "image/webp": {} },
        },
        responses: {
          "201": {
            description: "Photo saved",
            content: { "application/json": { schema: photoSchema } },
          },
          "400": {
            description: "Invalid site id",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "401": {
            description: "Unauthorized",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "404": {
            description: "No accessible site with this id",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "413": {
            description: "The file is larger than 10 MB",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "415": {
            description: "The file is not a readable PNG, JPEG or WebP image",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "500": {
            description: "Unexpected server error",
            content: { "application/problem+json": { schema: problemSchema } },
          },
        },
      },
    },
    "/api/v1/sites/{siteId}/pages": {
      get: {
        summary: "List pages of a site",
        security: [{ sessionCookie: [] }],
        requestParams: { path: siteParamsSchema },
        responses: {
          "200": {
            description: "List of pages",
            content: {
              "application/json": {
                schema: z.array(pageSchema),
              },
            },
          },
          "400": {
            description: "Invalid site id",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "401": {
            description: "Unauthorized",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "404": {
            description: "No accessible site with this id",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "500": {
            description: "Unexpected server error",
            content: { "application/problem+json": { schema: problemSchema } },
          },
        },
      },
      post: {
        summary: "Create a page",
        requestParams: { path: siteParamsSchema },
        security: [{ sessionCookie: [] }],
        requestBody: {
          content: {
            "application/json": {
              schema: createPageSchema,
            },
          },
        },
        responses: {
          "201": {
            description: "Page created",
            headers: z.object({
              Location: z
                .string()
                .meta({ description: "URL of the created page" }),
            }),
            content: {
              "application/json": { schema: pageSchema },
            },
          },
          "400": {
            description: "Invalid site id, invalid JSON or validation failed",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "401": {
            description: "Unauthorized",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "404": {
            description: "No accessible site with this id",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "409": {
            description: "This site already has a page with this slug",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "500": {
            description: "Unexpected server error",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
        },
      },
      patch: {
        summary: "Reorder the pages of a site",
        security: [{ sessionCookie: [] }],
        requestParams: { path: siteParamsSchema },
        requestBody: {
          content: { "application/json": { schema: reorderPagesSchema } },
        },
        responses: {
          "200": {
            description: "All pages of the site in the new order",
            content: { "application/json": { schema: z.array(pageSchema) } },
          },
          "400": {
            description: "Invalid site id, invalid JSON or validation failed",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "401": {
            description: "Unauthorized",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "404": {
            description: "No accessible site with this id",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "409": {
            description: "The list does not contain every page exactly once",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "500": {
            description: "Unexpected server error",
            content: { "application/problem+json": { schema: problemSchema } },
          },
        },
      },
    },
    "/api/v1/pages/{id}": {
      get: {
        summary: "Get a page by id",
        security: [{ sessionCookie: [] }],
        requestParams: {
          path: pageParamsSchema,
        },
        responses: {
          "401": {
            description: "Unauthorized",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "500": {
            description: "Unexpected server error",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "200": {
            description: "The page",
            content: {
              "application/json": { schema: pageSchema },
            },
          },
          "404": {
            description: "No page with this id",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "400": {
            description: "Invalid page id",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
        },
      },
      patch: {
        summary: "Update a page by id",
        security: [{ sessionCookie: [] }],
        requestBody: {
          content: {
            "application/json": {
              schema: updatePageSchema,
            },
          },
        },
        requestParams: {
          path: pageParamsSchema,
        },
        responses: {
          "200": {
            description: "Page updated",
            content: {
              "application/json": {
                schema: pageSchema,
              },
            },
          },
          "400": {
            description: "Invalid page id",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "401": {
            description: "Unauthorized",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "404": {
            description: "No page with this id",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "409": {
            description:
              "The slug is already taken, or the page is published and its slug is locked",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "500": {
            description: "Unexpected server error",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
        },
      },
      delete: {
        summary: "Delete a page by id",
        security: [{ sessionCookie: [] }],
        requestParams: {
          path: pageParamsSchema,
        },
        responses: {
          "204": {
            description: "Page deleted",
          },
          "400": {
            description: "Invalid page id",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "401": {
            description: "Unauthorized",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "404": {
            description: "No page with this id",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "500": {
            description: "Unexpected server error",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
        },
      },
    },
    "/api/v1/pages/{id}/blocks": {
      get: {
        summary: "List blocks of a page",
        security: [{ sessionCookie: [] }],
        requestParams: {
          path: pageParamsSchema,
        },
        responses: {
          "401": {
            description: "Unauthorized",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "500": {
            description: "Unexpected server error",
            content: { "application/problem+json": { schema: problemSchema } },
          },
          "200": {
            description: "Blocks of the page, ordered by position",
            content: {
              "application/json": { schema: z.array(blockSchema) },
            },
          },
          "400": {
            description: "Invalid page id",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "404": {
            description: "No page with this id",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
        },
      },
      post: {
        summary: "Add a block at the end of a page",
        security: [{ sessionCookie: [] }],
        requestParams: {
          path: pageParamsSchema,
        },
        requestBody: {
          content: {
            "application/json": { schema: createBlockSchema },
          },
        },
        responses: {
          "201": {
            description: "Block created",
            headers: z.object({
              Location: z
                .string()
                .meta({ description: "URL of the created block" }),
            }),
            content: {
              "application/json": { schema: blockSchema },
            },
          },
          "400": {
            description: "Invalid page id, invalid JSON or validation failed",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "401": {
            description: "Unauthorized",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "404": {
            description: "No page with this id",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "500": {
            description: "Unexpected server error",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
        },
      },
      patch: {
        summary: "Reorder the blocks of a page",
        security: [{ sessionCookie: [] }],
        requestParams: {
          path: pageParamsSchema,
        },
        requestBody: {
          content: {
            "application/json": { schema: reorderBlocksSchema },
          },
        },
        responses: {
          "200": {
            description: "All blocks of the page in the new order",
            content: {
              "application/json": { schema: z.array(blockSchema) },
            },
          },
          "400": {
            description: "Invalid page id, invalid JSON or validation failed",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "401": {
            description: "Unauthorized",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "404": {
            description: "No page with this id",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "409": {
            description: "The list does not contain every block exactly once",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "500": {
            description: "Unexpected server error",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
        },
      },
    },
    "/api/v1/pages/{id}/blocks/{blockId}": {
      patch: {
        summary: "Update the content of a block",
        security: [{ sessionCookie: [] }],
        requestParams: {
          path: blockParamsSchema,
        },
        requestBody: {
          content: {
            "application/json": { schema: updateBlockSchema },
          },
        },
        responses: {
          "200": {
            description: "Block updated",
            content: {
              "application/json": { schema: blockSchema },
            },
          },
          "400": {
            description:
              "Invalid page or block id, invalid JSON or validation failed",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "401": {
            description: "Unauthorized",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "404": {
            description: "No block with this id on this page",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "409": {
            description: "The block has a different type",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "500": {
            description: "Unexpected server error",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
        },
      },
      delete: {
        summary: "Delete a block",
        security: [{ sessionCookie: [] }],
        requestParams: {
          path: blockParamsSchema,
        },
        responses: {
          "204": {
            description: "Block deleted",
          },
          "400": {
            description: "Invalid page or block id",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "401": {
            description: "Unauthorized",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "404": {
            description: "No block with this id on this page",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
          "500": {
            description: "Unexpected server error",
            content: {
              "application/problem+json": { schema: problemSchema },
            },
          },
        },
      },
    },
  },
});
