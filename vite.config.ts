// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import path from "node:path";
import type { Plugin, ResolvedConfig } from "vite";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/tanstack/vite";

// @lovable.dev/mcp-js checks path.resolve(config.root, ...) against config.root + path.sep,
// which fails on Windows because Vite normalizes config.root to forward slashes.
function withNativeRoot(plugin: Plugin): Plugin {
  const originalConfigResolved = plugin.configResolved;
  if (typeof originalConfigResolved !== "function") {
    return plugin;
  }

  return {
    ...plugin,
    configResolved(config: ResolvedConfig) {
      const nativeConfig = Object.create(config, {
        root: { value: path.resolve(config.root), enumerable: true },
      }) as ResolvedConfig;
      return originalConfigResolved.call(this, nativeConfig);
    },
  };
}

export default defineConfig({
  nitro: {
    preset: process.env.NITRO_PRESET || (process.env.VERCEL ? "vercel" : "node-server"),
  },
  vite: {
    plugins: [withNativeRoot(mcpPlugin())],
    environments: {
      ssr: {
        build: {
          rollupOptions: {
            output: {
              inlineDynamicImports: true,
            },
          },
        },
      },
    },
  },
});

