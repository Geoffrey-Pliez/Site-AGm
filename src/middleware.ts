import { defineMiddleware } from "astro:middleware";
import { getSequenceRedirectForRoutePath } from "./lib/contentMap";

export const onRequest = defineMiddleware(async (context, next) => {
  const target = getSequenceRedirectForRoutePath(context.url.pathname);
  if (target) return context.redirect(target, 301);
  return next();
});
