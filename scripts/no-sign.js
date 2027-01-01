exports.default = async function () {
  // Custom no-op sign script to bypass winCodeSign symlink requirement on Windows when no certificate is supplied.
  return true;
};
