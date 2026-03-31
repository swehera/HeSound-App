module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    ['module:react-native-dotenv', {
      moduleName: '@env',
      path: '.env',
      safe: false,
      allowUndefined: true,
    }],
    ['module-resolver', {
      root: ['./src'],
      extensions: ['.ios.js', '.android.js', '.js', '.jsx', '.ts', '.tsx', '.json'],
      alias: {
        '@components': './src/components',
        '@screens': './src/screens',
        '@navigation': './src/navigation',
        '@redux': './src/redux',
        '@services': './src/services',
        '@hooks': './src/hooks',
        '@utils': './src/utils',
        '@config': './src/config',
        '@styles': './src/styles',
        '@assets': './src/assets',
      },
    }],
    'react-native-reanimated/plugin',
  ],
};
