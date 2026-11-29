// Default Expo config, plus one change: JSX in our own code (src/ and App.js)
// goes through src/a11y/jsx-runtime.js, which applies the accessibility
// settings (colour-vision modes, haptic taps) to every screen on both sides.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const norm = (p) => path.resolve(p).toLowerCase();
const SRC = norm(path.join(__dirname, 'src')) + path.sep;
const APP = norm(path.join(__dirname, 'App.js'));
const SHIMS = {
  'react/jsx-runtime': path.join(__dirname, 'src', 'a11y', 'jsx-runtime.js'),
  'react/jsx-dev-runtime': path.join(__dirname, 'src', 'a11y', 'jsx-dev-runtime.js'),
};

const previous = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const shim = SHIMS[moduleName];
  if (shim) {
    const from = norm(context.originModulePath);
    // the shims themselves use React's own runtime
    const isShim = Object.values(SHIMS).some((f) => norm(f) === from);
    if ((from.startsWith(SRC) && !isShim) || from === APP) {
      return { type: 'sourceFile', filePath: shim };
    }
  }
  return (previous ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = config;
