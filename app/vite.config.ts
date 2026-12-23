import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

function localR2Plugin(): Plugin {
  const r2Root = path.resolve(__dirname, "../dist-r2");
  const mimeFor = (file: string) => {
    if (file.endsWith(".m4a")) return "audio/mp4";
    if (file.endsWith(".json")) return "application/json; charset=utf-8";
    if (file.endsWith(".zip")) return "application/zip";
    return "application/octet-stream";
  };

  const attach = (middlewares: any) => {
    middlewares.use("/r2", (req: any, res: any, next: any) => {
      const reqPath = decodeURIComponent((req.url || "/").split("?")[0]);
      const fullPath = path.resolve(r2Root, "." + reqPath);
      if (!fullPath.startsWith(r2Root + path.sep) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        return next();
      }
      const stat = fs.statSync(fullPath);
      const mime = mimeFor(fullPath);
      res.setHeader("Access-Control-Allow-Origin", "*");
      const range = req.headers.range;
      if (range) {
        const match = /bytes=(\d*)-(\d*)/.exec(range);
        const start = match && match[1] ? parseInt(match[1], 10) : 0;
        const end = match && match[2] ? parseInt(match[2], 10) : stat.size - 1;
        res.statusCode = 206;
        res.setHeader("Content-Range", `bytes ${start}-${end}/${stat.size}`);
        res.setHeader("Accept-Ranges", "bytes");
        res.setHeader("Content-Length", end - start + 1);
        res.setHeader("Content-Type", mime);
        fs.createReadStream(fullPath, { start, end }).pipe(res);
      } else {
        res.setHeader("Accept-Ranges", "bytes");
        res.setHeader("Content-Length", stat.size);
        res.setHeader("Content-Type", mime);
        fs.createReadStream(fullPath).pipe(res);
      }
    });
  };

  return {
    name: "koinevox-local-r2",
    configureServer(server) {
      attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react(), localR2Plugin()],
  server: {
    port: 5173,
    strictPort: true,
  },
});
