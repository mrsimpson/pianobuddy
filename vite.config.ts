import { lernapps } from "@lernapps/tooling/preset";
import { interactive } from "@lernapps/app-templates/interactive/plugin";

/** Whether tests can depend on a file: not on the plan or on prose, but on the architecture. */
const affectsTests = (file: string) => !/\/\.vibe\/|\.md$/.test(file) || file.includes("/docs/arc42/");

export default lernapps({
  plugins: [interactive()],
  lint: { jsPlugins: ["./lint/static-imports.js"], rules: { "app/static-imports": "error" } },
  // the pre-commit hook of the tooling runs these on exactly what is committed, then format, lint and types
  staged: {
    "*": (files) => (files.some(affectsTests) ? ["vp test run", "vp build", "playwright test"] : []),
  },
});
