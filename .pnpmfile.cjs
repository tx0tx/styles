/**
 * `REACT_MAJOR=18 pnpm install --no-lockfile` resolves the whole workspace
 * against React 18, the oldest supported major, so `make test-react18` runs the
 * suites on a dependency graph with a single React. Without the variable this
 * file changes nothing.
 */
const REACT_18 = {
  react: "18.3.1",
  "react-dom": "18.3.1",
  "react-is": "18.3.1",
  "@types/react": "18.3.32",
  "@types/react-dom": "18.3.7",
};

function readPackage(pkg) {
  if (process.env.REACT_MAJOR !== "18") return pkg;
  for (const field of ["dependencies", "devDependencies"]) {
    for (const [name, version] of Object.entries(REACT_18)) {
      if (pkg[field]?.[name]) pkg[field][name] = version;
    }
  }
  return pkg;
}

module.exports = { hooks: { readPackage } };
