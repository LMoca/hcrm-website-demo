import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";

// What HCRM's team published in the CMS, pulled by scripts/cms-pull.mjs before the build (null without a CMS).
const cmsFile = path.resolve(__dirname, "src/data/cms-content.json");
const cms = fs.existsSync(cmsFile) ? fs.readFileSync(cmsFile, "utf8") : "null";

/**
 * `npm run dev` answers POST /api/contact with the real Vercel function (api/contact.ts), so the contact form can be
 * tried locally: a dry run without RESEND_API_KEY, a real email with it (set it in .env.local or the shell).
 */
function devApi(): Plugin {
  return {
    name: "hcrm-dev-api",
    configureServer(server) {
      // .env.local's Resend settings, for the function (Vite itself only exposes VITE_* to the browser)
      for (const [k, v] of Object.entries(loadEnv(server.config.mode, process.cwd(), ["RESEND_", "CONTACT_"]))) process.env[k] ??= v;
      server.middlewares.use("/api/contact", async (req, res) => {
        const chunks: Buffer[] = [];
        for await (const c of req) chunks.push(c as Buffer);
        const url = `http://${req.headers.host}${req.originalUrl ?? req.url}`;
        const request = new Request(url, {
          method: req.method,
          headers: req.headers as Record<string, string>,
          body: req.method === "GET" || req.method === "HEAD" ? undefined : Buffer.concat(chunks),
        });
        const mod = await server.ssrLoadModule("/api/contact.ts");
        const handler = req.method === "POST" ? mod.POST : mod.GET;
        const out: Response = await handler(request);
        res.statusCode = out.status;
        out.headers.forEach((v, k) => res.setHeader(k, v));
        res.end(await out.text());
      });
    },
  };
}

/** `npm run preview` serves /cms-preview/ like Vercel: any screen of the preview loads its index.html. */
function previewCms(): Plugin {
  return {
    name: "hcrm-cms-preview",
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url ?? "";
        if (/^\/cms-preview\/[^.?]*(\?|$)/.test(url)) req.url = "/cms-preview/index.html";
        next();
      });
    },
  };
}

export default defineConfig({
  server: { port: 8081 },
  plugins: [react(), devApi(), previewCms()],
  define: { __CMS__: cms },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
