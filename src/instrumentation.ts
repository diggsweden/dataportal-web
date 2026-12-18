/**
 * Runs once when the Next.js server starts.
 *
 * Next.js compiles this file for both the Node.js and Edge runtimes. The
 * Node.js-only setup (egress proxy) lives in `instrumentation-node.ts` and is
 * imported behind a direct `NEXT_RUNTIME` check, which the bundler uses to keep
 * it out of the Edge build.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { registerNode } = await import("./instrumentation-node");
    await registerNode();
  }
}
