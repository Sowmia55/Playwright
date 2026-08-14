import * as dotenv from "dotenv";
import * as path from "path";
import { createConfig } from "./playwright.factory";

dotenv.config({ path: path.resolve(__dirname, ".env") });

export { createConfig } from "./playwright.factory";

export default createConfig({
  globalSetup: undefined,
  globalTeardown: undefined,
});
