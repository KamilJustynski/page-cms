import * as z from "zod";
import type { ProblemSchema } from "../validation/page";
import {
  BlockTypeMismatchError,
  FileTooLargeError,
  ForbiddenError,
  UnsupportedFileError,
  SlugConflictError,
  SlugLockedError,
  BlockOrderMismatchError,
  PageOrderMismatchError,
} from "@/lib/errors";

export type ProblemInput = Omit<ProblemSchema, "type">;

export function problemResponse(input: ProblemInput): Response {
  const problem: ProblemSchema = {
    ...input,
    type: "about:blank",
  };
  return Response.json(problem, {
    status: problem.status,
    headers: {
      "Content-Type": "application/problem+json",
    },
  });
}

export function validationProblem(err: z.ZodError): Response {
  const problem: ProblemInput = {
    title: "Bad Request",
    status: 400,
    detail: err.issues.map((e) => e.message).join(", "),
    code: "INVALID_DATA",
    invalidFields: err.issues.map((e) => ({
      name: e.path.length === 0 ? "root" : e.path.join("."),
      reason: e.message,
    })),
  };
  return problemResponse(problem);
}

export function notFoundProblem(resource: string, id: string): Response {
  const problem: ProblemInput = {
    title: "Not Found",
    status: 404,
    detail: `${resource} with id "${id}" not found.`,
    code: "NOT_FOUND",
  };

  return problemResponse(problem);
}

export function errorProblem(error: unknown, detail: string): Response {
  if (error instanceof ForbiddenError) {
    return problemResponse({
      title: "Forbidden",
      status: 403,
      detail: error.message,
      code: "FORBIDDEN",
    });
  }

  if (error instanceof FileTooLargeError) {
    return problemResponse({
      title: "Content Too Large",
      status: 413,
      detail: error.message,
      code: "FILE_TOO_LARGE",
    });
  }

  if (error instanceof UnsupportedFileError) {
    return problemResponse({
      title: "Unsupported Media Type",
      status: 415,
      detail: error.message,
      code: "UNSUPPORTED_FILE",
    });
  }

  if (error instanceof SlugConflictError) {
    return problemResponse({
      title: "Conflict",
      status: 409,
      detail: error.message,
      code: "SLUG_CONFLICT",
    });
  }

  if (error instanceof SlugLockedError) {
    return problemResponse({
      title: "Conflict",
      status: 409,
      detail: error.message,
      code: "SLUG_LOCKED",
    });
  }

  if (error instanceof SyntaxError) {
    return problemResponse({
      title: "Bad Request",
      status: 400,
      detail: "The request body contains invalid JSON.",
      code: "INVALID_JSON",
    });
  }

  if (error instanceof BlockTypeMismatchError) {
    return problemResponse({
      title: "Conflict",
      status: 409,
      detail: error.message,
      code: "BLOCK_TYPE_MISMATCH",
    });
  }

  if (error instanceof BlockOrderMismatchError) {
    return problemResponse({
      title: "Conflict",
      status: 409,
      detail: error.message,
      code: "BLOCK_ORDER_MISMATCH",
    });
  }

  if (error instanceof PageOrderMismatchError) {
    return problemResponse({
      title: "Conflict",
      status: 409,
      detail: error.message,
      code: "PAGE_ORDER_MISMATCH",
    });
  }

  console.error(error);
  return problemResponse({
    title: "Internal Server Error",
    status: 500,
    detail,
    code: "SERVER_ERROR",
  });
}
