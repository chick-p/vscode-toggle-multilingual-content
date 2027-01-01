import * as fs from "fs/promises";
import * as os from "os";
import * as path from "path";

import { runTests } from "@vscode/test-electron";

async function main() {
  // VS Code creates an IPC socket in the user data directory, and macOS limits
  // socket paths to 103 characters. The default location inside the repository
  // can exceed that, depending on where the repository is cloned.
  const userDataDir = await fs.mkdtemp(path.join(os.tmpdir(), "vscode-test-"));

  try {
    // The folder containing the Extension Manifest package.json
    // Passed to `--extensionDevelopmentPath`
    const extensionDevelopmentPath = path.resolve(__dirname, "../../");

    // The path to test runner
    // Passed to --extensionTestsPath
    const extensionTestsPath = path.resolve(__dirname, "./suite/index");

    // Download VS Code, unzip it and run the integration test
    await runTests({
      extensionDevelopmentPath,
      extensionTestsPath,
      launchArgs: [`--user-data-dir=${userDataDir}`],
    });
  } catch {
    console.error("Failed to run tests");
    process.exitCode = 1;
  } finally {
    await fs.rm(userDataDir, { recursive: true, force: true });
  }
}

main();
