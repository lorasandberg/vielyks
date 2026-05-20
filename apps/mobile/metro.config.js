const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const reporoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// Add 'js', 'json', 'ts', 'tsx' to ensure all extensions are checked
config.resolver.sourceExts = config.resolver.sourceExts.filter((ext) => ext !== "sql");
config.resolver.sourceExts.push("mjs");
config.resolver.assetExts.push("sql");

config.watchFolders = [reporoot];

config.resolver.nodeModulesPaths = [path.resolve(projectRoot, "node_modules"), path.resolve(reporoot, "node_modules")];

config.resolver.unstable_enableSymlinks = true;

module.exports = config;
