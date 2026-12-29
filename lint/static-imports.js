// Lint rule: a file names everything it uses in static imports at its top. test/architecture.test.ts relies on it to
// compare the imports with the architecture.
const message = "Use a static import at the top of the file: test/architecture.test.ts compares it with docs/arc42/.";

const isRequire = (callee) => callee.type === "Identifier" && ["require", "createRequire"].includes(callee.name);
const isGlob = (callee) =>
  callee.type === "MemberExpression" && callee.object.type === "MetaProperty" && /^glob/.test(callee.property.name);

export default {
  meta: { name: "app" },
  rules: {
    "static-imports": {
      create: (context) => ({
        ImportExpression: (node) => context.report({ node, message }),
        TSImportType: (node) => context.report({ node, message }),
        TSImportEqualsDeclaration: (node) => context.report({ node, message }),
        CallExpression(node) {
          if (isRequire(node.callee) || isGlob(node.callee)) context.report({ node, message });
        },
      }),
    },
  },
};
