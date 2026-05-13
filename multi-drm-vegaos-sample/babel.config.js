module.exports = api => {
  const babelEnv = api.env();

  const plugins = [
    [
      '@babel/plugin-transform-react-jsx',
      {
        runtime: 'automatic',
      },
    ],
    '@amazon-devices/react-native-reanimated/plugin',
  ];

  if (babelEnv === 'production') {
    plugins.push([
      'transform-remove-console',
      { exclude: ['error', 'warn'] },
    ]);
  }

  const presets = [
    [
      'module:metro-react-native-babel-preset',
      { useTransformReactJSXExperimental: true },
    ],
  ];

  return {
    presets,
    plugins,
  };
};
