module.exports = function (api) {
  api.cache(true);
  return {
    // NativeWind v4: className support via the css-interop JSX runtime.
    // Reanimated/Worklets plugin is added automatically by babel-preset-expo (SDK 58).
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
  };
};
