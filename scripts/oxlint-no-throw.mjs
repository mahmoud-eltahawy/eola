// Oxlint JS plugin: keep the project's "return a Result instead of throwing" rule.
// Oxlint has no native equivalent of ESLint's `no-restricted-syntax: ThrowStatement`.
const noThrow = {
  meta: {
    type: 'problem',
    docs: { description: 'Return a Result instead of throwing.' },
    messages: { noThrow: 'Return a Result instead of throwing.' },
    schema: [],
  },
  create(context) {
    return {
      ThrowStatement(node) {
        context.report({ node, messageId: 'noThrow' });
      },
    };
  },
};

export default {
  meta: { name: 'project' },
  rules: { 'no-throw': noThrow },
};
