import { createServerFn } from "@tanstack/react-start";
import { fetchPublicOverrides } from "./settings.server";

// Public: the restaurant details shown on the website. Never fails: falls back to the built-in values.
export const getPublicSettings = createServerFn({ method: "GET" }).handler(async () => fetchPublicOverrides());
