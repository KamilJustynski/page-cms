import { createDocument } from "zod-openapi";
import {
  pageSchema,
  createPageSchema,
  problemSchema,
  pageParamsSchema,
  updatePageSchema,
} from "@/lib/validation/page";
import {
  blockParamsSchema,
  blockSchema,
  createBlockSchema,
  reorderBlocksSchema,
  updateBlockSchema,
} from "@/lib/validation/block";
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
    "/api/v1/pages": {
      get: {
        summary: "List all pages",
        responses: {
          "200": {
            description: "List of pages",
            content: {
              "application/json": {
                schema: z.array(pageSchema),
              },
            },
          },
        },
      },
      post: {
        summary: "Create a page",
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
            description: "Invalid JSON or validation failed",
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
          "409": {
            description: "A page with this slug already exists",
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
    "/api/v1/pages/{id}": {
      get: {
        summary: "Get a page by id",
        requestParams: {
          path: pageParamsSchema,
        },
        responses: {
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
        requestParams: {
          path: pageParamsSchema,
        },
        responses: {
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
