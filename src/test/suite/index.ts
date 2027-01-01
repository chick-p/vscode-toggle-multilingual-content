import * as path from "path";
import Mocha from "mocha";
import { Glob } from "glob";

export async function run(): Promise<void> {
  // Create the mocha test
  const mocha = new Mocha({
    ui: "tdd",
    color: true,
  });

  const testsRoot = path.resolve(__dirname, "..");

  // Glob test files
  const jsFiles = new Glob("**/**.test.js", { cwd: testsRoot });

  for await (const jsFile of jsFiles) {
    mocha.addFile(path.resolve(testsRoot, jsFile));
  }

  // VS Code exits as soon as this promise settles, so it has to stay pending
  // until mocha finishes; otherwise test failures never reach the exit code.
  await new Promise<void>((resolve, reject) => {
    mocha.run((failures) => {
      if (failures > 0) {
        reject(new Error(`${failures} tests failed.`));
      } else {
        resolve();
      }
    });
  });
}
