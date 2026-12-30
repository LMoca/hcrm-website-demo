// Loads the site's built-in content (TypeScript in src/data/) for the Node scripts, with the CMS switched off
// (__CMS__ = null), so they always see the content as committed: the import seed and the round-trip test use it.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export async function loadBuiltIn() {
  const entry = `
    export { builtInArticles as articles } from "./src/data/resources";
    export { builtInFaqGroups as faqGroups, homeQuestions } from "./src/data/faqs";
    export { builtInGuidelineGroups as guidelineGroups } from "./src/data/guidelines";
    export { SITE as site } from "./src/data/site";
  `;
  const out = await build({
    stdin: { contents: entry, resolveDir: root, loader: "ts" },
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    alias: { "@": path.join(root, "src") },
    define: { __CMS__: "null" },
    logLevel: "silent",
  });
  return import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString("base64")}`);
}
