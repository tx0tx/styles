import { createServer } from "vite";

/** Loads modules through a throwaway Vite SSR server, closed once `use` settles. */
export async function withSsrModules<T>(
  use: (load: (file: string) => Promise<Record<string, unknown>>) => Promise<T>,
): Promise<T> {
  // The brand module contains JSX, which Node cannot strip on its own; Vite loads it.
  const vite = await createServer({
    configFile: false,
    appType: "custom",
    logLevel: "error",
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    return await use((file) => vite.ssrLoadModule(file));
  } finally {
    await vite.close();
  }
}
