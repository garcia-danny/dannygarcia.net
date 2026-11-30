interface Window {
  /** Plausible analytics (stub defined in public/plausible-init.js) */
  plausible?: (event: string, options?: { props?: Record<string, string> }) => void;
}

declare module "remark-collapse" {
  interface CollapseOptions {
    test?: string;
    summary?: string;
  }

  const remarkCollapse: (options?: CollapseOptions) => unknown;
  export default remarkCollapse;
}
