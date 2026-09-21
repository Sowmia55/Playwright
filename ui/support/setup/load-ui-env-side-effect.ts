/**
 * Side-effect entry: Load UI/API dotenv before any fixture module reads process.env.
 * Import this as the **first** line in `ui/support/fixtures/iam/index.ts`.
 */
import { ensureUiTestEnvLoaded } from "./load-ui-env";

ensureUiTestEnvLoaded();
