type ImportExpression = { source: { type: string; value?: unknown } };
type Context = {
  report: (finding: { node: ImportExpression; message: string }) => void;
};

const STYLED_MODULE = /\.(svelte|s?css)$/;

const literalModule = {
  create: (context: Context) => ({
    ImportExpression(node: ImportExpression) {
      const { value } = node.source;
      if (typeof value === 'string' && !STYLED_MODULE.test(value)) return;

      context.report({
        node,
        message:
          "Never import a component or a stylesheet lazily, or any module by a path that is not a literal: the reload for a stale chunk can't tell a lazy component's stylesheet from a route's.",
      });
    },
  }),
};

export default {
  meta: { name: 'lazy-imports' },
  rules: { 'literal-module': literalModule },
};
