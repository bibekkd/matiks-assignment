const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

const skiaRoot = path.dirname(
  require.resolve('@shopify/react-native-skia/package.json')
);
const skiaCompiledEntry = path.join(skiaRoot, 'lib/module/index.js');
const skiaLibModuleDir = path.join(skiaRoot, 'lib/module');
const skiaSrcDir = path.join(skiaRoot, 'src');

/**
 * @shopify/react-native-skia ships with "react-native": "src/index.ts" in
 * package.json. Metro prefers this field for RN apps and loads the raw
 * TypeScript source. During Hot Module Replacement (HMR), that source file
 * is re-evaluated, which calls codegenNativeComponent("SkiaPictureView")
 * a second time and throws:
 *   "Tried to register two views with the same name SkiaPictureView"
 *
 * Fix 1: redirect top-level Skia imports to the compiled lib/module output.
 * Internal Skia imports (from within the skia src/ tree) are left alone so
 * that relative paths inside the package continue to resolve correctly.
 *
 * Fix 2: inside lib/module, Canvas.js and SkiaPictureView.js both import
 * ../specs/SkiaPictureViewNativeComponent. The compiled JS version has its
 * TypeScript generics stripped — just codegenNativeComponent("SkiaPictureView")
 * with no <NativeProps> — so @react-native/babel-plugin-codegen fails with:
 *   "Could not find component config for native component"
 * Redirect those imports to the TypeScript source which still carries the
 * NativeProps type annotation the codegen plugin requires.
 */
const upstream = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  const fromSkiaSrc = context.originModulePath.startsWith(skiaSrcDir);
  const fromSkiaLibModule = context.originModulePath.startsWith(skiaLibModuleDir);

  if (moduleName === '@shopify/react-native-skia' && !fromSkiaSrc) {
    return { filePath: skiaCompiledEntry, type: 'sourceFile' };
  }

  // Redirect the compiled (type-erased) spec to the TypeScript source so that
  // babel-plugin-codegen can find the NativeProps component config.
  if (fromSkiaLibModule && moduleName.endsWith('SkiaPictureViewNativeComponent')) {
    return {
      filePath: path.join(skiaSrcDir, 'specs/SkiaPictureViewNativeComponent.ts'),
      type: 'sourceFile',
    };
  }

  if (upstream) return upstream(context, moduleName, platform);
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
