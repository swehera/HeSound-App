const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

const config = {
  resolver: {
    assetExts: ['bin', 'txt', 'jpg', 'png', 'gif', 'webp', 'ttf', 'otf', 'mp3', 'wav', 'aac'],
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
