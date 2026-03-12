const path = require("path");

module.exports = function (api) {
  api.cache.never();
  const appDir = path.resolve(__dirname, "app");

  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    plugins: [
      ({ types: t }) => ({
        visitor: {
          MemberExpression(p, state) {
            if (p.matchesPattern('process.env.EXPO_ROUTER_APP_ROOT')) {
              const filename = state.file.opts.filename;
              if (filename) {
                const fileDir = path.dirname(filename);
                let relativePath = path.relative(fileDir, appDir).replace(/\\/g, '/');
                if (!relativePath.startsWith('.')) {
                  relativePath = './' + relativePath;
                }
                console.log(`[App Babel] Inlining ${relativePath} into ${path.basename(filename)}`);
                p.replaceWith(t.stringLiteral(relativePath));
              }
            } else if (p.matchesPattern('process.env.EXPO_ROUTER_IMPORT_MODE')) {
              p.replaceWith(t.stringLiteral('sync'));
            }
          },
        },
      }),
      "react-native-reanimated/plugin",
    ],
  };
};
