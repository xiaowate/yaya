module.exports = {
  preset: 'react-native',
  transformIgnorePatterns: [
    '<rootDir>/../../node_modules/.pnpm/(?!(react-native|@react-native\\+js-polyfills|@react-native\\+|@react-native-community\\+)@)',
    'node_modules/(?!.pnpm|react-native|@react-native|@react-native-community)',
  ],
};
