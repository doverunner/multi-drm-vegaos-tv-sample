module.exports = {
  // root: true stops ESLint from searching parent directories.
  // This keeps the app's Babel-based ESLint config from being loaded
  // while hls.js is built here, which would cause parse errors.
  root: true,
};
