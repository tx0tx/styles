import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { createServer, searchForWorkspaceRoot, type ViteDevServer } from "vite";
import { type CliIo, type Command, EXIT_FAILURE, EXIT_OK, EXIT_USAGE } from "./command.ts";

export interface GalleryOptions {
  galleryRoot?: string | undefined;
  brand?: string | undefined;
  brandExport?: string | undefined;
  theme?: string | undefined;
  port?: number | undefined;
}

/** A problem with the command's inputs (exit 2). */
export class GalleryInputError extends Error {}

const DEFAULT_PORT = 5173;
const MAX_PORT = 65535;
const DEFAULT_GALLERY_ROOT = fileURLToPath(new URL("./gallery/apps/gallery/", import.meta.url));

const USAGE = [
  "Usage: jp-styles gallery [--theme <css>] [--brand <tsx>] [--brand-export <name>] [--port <n>]",
  "",
  "  --theme <css>                A stylesheet from jp-styles theme build",
  "  --brand <tsx>                A module whose default export is a defineBrand() result",
  "  --brand-export <name>        Use this named export instead of default",
  "  --port <n>                   Port to listen on (default 5173)",
  "  -h, --help                   Show this help",
];

export async function startGallery(
  options: GalleryOptions,
): Promise<{ server: ViteDevServer; url: string; brandName: string }> {
  const galleryRoot = options.galleryRoot ?? DEFAULT_GALLERY_ROOT;
  const { brand, brandExport, theme } = options;
  if (brand && !existsSync(resolve(brand))) throw new GalleryInputError(`cannot read ${brand}`);
  if (theme) {
    const themeFile = resolve(theme);
    if (!existsSync(themeFile)) throw new GalleryInputError(`cannot read ${theme}`);
    if (!/\.(jp-theme-[a-z0-9-]+)/.test(readFileSync(themeFile, "utf8")))
      throw new GalleryInputError(
        `${themeFile} has no .jp-theme-<name> class: build it with jp-styles theme build`,
      );
  }
  process.env.JP_GALLERY_BRAND = brand ? resolve(brand) : "";
  process.env.JP_GALLERY_BRAND_EXPORT = brandExport ?? "default";
  process.env.JP_GALLERY_THEME = theme ? resolve(theme) : "";

  const server = await createServer({
    configFile: join(galleryRoot, "vite.config.ts"),
    root: galleryRoot,
    logLevel: "warn",
    server: {
      host: "127.0.0.1",
      port: options.port ?? DEFAULT_PORT,
      strictPort: false,
      // Merged with the config's own list: lets Vite serve the app's node_modules (fonts, React).
      fs: { allow: [searchForWorkspaceRoot(process.cwd())] },
    },
    resolve: { dedupe: ["react", "react-dom"] },
  });
  await server.listen();
  const url = server.resolvedUrls?.local[0];
  if (!url) {
    await server.close();
    throw new Error("the gallery server reported no URL");
  }
  const brandModule = (await server.ssrLoadModule("virtual:jp-brand")) as {
    default: { name: string };
  };
  return { server, url, brandName: brandModule.default.name };
}

function parseGalleryArgs(args: string[]) {
  try {
    return parseArgs({
      args,
      strict: true,
      options: {
        theme: { type: "string" },
        brand: { type: "string" },
        "brand-export": { type: "string" },
        port: { type: "string" },
        help: { type: "boolean", short: "h" },
      },
    }).values;
  } catch {
    return undefined;
  }
}

export async function runGallery(
  args: string[],
  io: CliIo,
  signal: AbortSignal,
  galleryRoot?: string,
): Promise<number> {
  const values = parseGalleryArgs(args);
  if (values === undefined) {
    for (const line of USAGE) io.stderr(line);
    return EXIT_USAGE;
  }
  if (values.help) {
    for (const line of USAGE) io.stdout(line);
    return EXIT_OK;
  }
  const port = values.port === undefined ? DEFAULT_PORT : Number(values.port);
  if (!Number.isInteger(port) || port < 0 || port > MAX_PORT) {
    for (const line of USAGE) io.stderr(line);
    return EXIT_USAGE;
  }
  let started: Awaited<ReturnType<typeof startGallery>>;
  try {
    started = await startGallery({
      galleryRoot,
      brand: values.brand,
      brandExport: values["brand-export"],
      theme: values.theme,
      port,
    });
  } catch (error) {
    io.stderr(`jp-styles: ${(error as Error).message}`);
    return error instanceof GalleryInputError ? EXIT_USAGE : EXIT_FAILURE;
  }
  const { server, url, brandName } = started;
  io.stdout(`Gallery for ${brandName} at ${url}`);
  io.stdout("Press Ctrl+C to stop.");
  await new Promise<void>((done) => {
    const stop = () => {
      process.off("SIGINT", stop);
      signal.removeEventListener("abort", stop);
      done();
    };
    process.once("SIGINT", stop);
    signal.addEventListener("abort", stop, { once: true });
  });
  await server.close();
  return EXIT_OK;
}

export const galleryCommand: Command = {
  usage: "gallery [--theme <css>] [--brand <tsx>]",
  summary: "Browse every component in your theme and brand",
  run: (args, io) => runGallery(args, io, new AbortController().signal),
};
