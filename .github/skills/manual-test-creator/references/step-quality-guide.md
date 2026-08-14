# Step Quality Guide — Vagueness Detection + Suggestion Rules

Apply these rules to each step when creating a **new** manual test. Skip for conversions from existing files.

For every flagged step, do two things:
1. Explain the rule violation
2. **Suggest a corrected version** using context from the surrounding steps

Display all flags in a single block before asking the user to resolve them.

---

## Displaying Flags with Suggestions

```
VAGUENESS FLAGS — SUGGESTED FIXES
------------------------------------------------------------
Step 2: "Click" — missing target element or page (Rule V1)
  Context: Step 1 says "Navigate to Wellness home"
  Suggestion: "Click the All Incentives tab in the Wellness navigation"

Step 5: "Verify it works" — no expected outcome described (Rule V5)
  Context: Step 4 says "Click on self-report goal 20037"
  Suggestion: "Verify the self-report goals section is visible on the goal detail page"
------------------------------------------------------------
Accept suggestions (reply "accept all"), provide your own corrections, or reply "proceed as-is".
```

**How to derive suggestions:**
- Look at the 1-2 steps immediately before and after the flagged step for context
- For a missing target (V1): infer the element or page from what the user navigated to / opened
- For a missing expected outcome (V5): infer what "correct" would look like based on the action in the prior step
- For ambiguous pronouns (V6): replace the pronoun with the noun from the most recent step that introduced it
- If no context is available to make a confident suggestion, say: "No suggestion available — please describe this step"
- Never invent domain details (element names, field labels) that aren't implied by the surrounding steps

---

## Rule V1 — Missing Target Element or Page

**Trigger:** An action verb with no object, element name, page, or section.

**Examples:** "Click", "Navigate", "Select", "Fill", "Open"

**Correction prompt:**
> "What should the tester click/navigate to/select/fill? Please name the element, page, or section."

---

## Rule V2 — Missing Verb / Noun-Phrase-Only Step

**Trigger:** The step is a noun phrase with no action verb.

**Examples:** "The dashboard", "Claims page", "Submit button"

**Correction prompt:**
> "What action should the tester take with this element?"

---

## Rule V3 — Single-Word Step

**Trigger:** The entire step is a single word.

**Examples:** "Click", "Verify", "Login"

**Correction prompt:**
> "This step is too brief. Can you describe the full action the tester should take?"

---

## Rule V4 — Vague Verb with No Object

**Trigger:** "check", "verify", "validate", "confirm", "ensure", "assert" with no object.

**Examples:** "Verify it works", "Check that it's correct", "Ensure the page loads"

**Correction prompt:**
> "What specifically should be verified? Please describe the element, field, or outcome."

---

## Rule V5 — Validation Step Missing Expected Outcome

**Trigger:** A verification step that describes the action but doesn't state what the tester should observe.

**Examples:**
- "Verify the health assessment section" (visible? contains data? shows a score?)
- "Confirm the modal opens" (what should it contain?)

**Correction prompt:**
> "What should the tester observe? Please add the expected outcome."

Note: V5 steps become `[MANUAL CHECK]` markers. If the user provides the expected outcome, include it in the blockquote. If the user proceeds without one, include the step without a specific expected result.

---

## Rule V6 — Ambiguous Pronoun

**Trigger:** "it", "this", "that", "they", "the item", "the result" where the referent cannot be inferred from the immediately preceding step.

**Examples:** "Click on it", "Verify that it displays correctly"

**Correction prompt:**
> "What does '{{pronoun}}' refer to in this step? Please name the specific element or data."

---

## Rule V7 — Multi-Action Step (Non-Blocking Suggestion)

**Trigger:** More than two "and"/"then" conjunctions linking separate actions. Non-blocking — user may keep as-is.

**Example:** `"Log in and navigate to Wellness home and dismiss the popup and click All Incentives"`

**Suggestion:**
> "This step contains multiple actions. Would you like me to split it into separate steps? (Reply 'split' or 'keep as-is')"

---

## Step Classifier — Automated vs. Manual Check

After vagueness is resolved, classify each step by its opening verb:

### Automated (Playwright / Appium can execute)

**Verbs:** Navigate, Go to, Click, Fill, Select, Open, Enter, Type, Submit, Log in, Login, Scroll, Tap, Swipe, Launch, Dismiss, Close, Toggle, Hover, Drag, Drop, Upload, Download (initiate)

### `[MANUAL CHECK]` (human tester must perform)

**Verbs:** Verify, Confirm, Validate, Check, Ensure, Assert, Observe, Compare, Review

**Always `[MANUAL CHECK]` regardless of opening verb:**
- Email delivery or inbox checks
- PDF preview or download verification
- External-site redirect validation
- S3, DynamoDB, or backend data checks
- Visual / aesthetic quality ("looks correct", "is not cropped", "renders clearly")
- Biometric prompts on device

### Format for `[MANUAL CHECK]` steps

```markdown
> **[MANUAL CHECK]** Verify the self-report goals section is visible on the goal detail page.
> Expected: Title and reporting fields are shown for the logged-in member's own goal.
```

Include the `Expected:` sub-line whenever the expected outcome was provided or inferred.
