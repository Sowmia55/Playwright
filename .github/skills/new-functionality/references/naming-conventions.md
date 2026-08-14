# Naming Conventions

## Input Tokens

Before generating any files, derive the following token variants from the user-provided **domain name** and **sub-feature name** (`sf`). Every template file uses these exact token names as placeholders.

| Token | Derivation | Example (domain `wellness`, sf `rewards`) |
| :--- | :--- | :--- |
| `<kebab>` | domain, kebab-case | `wellness` |
| `<Pascal>` | domain, PascalCase | `Wellness` |
| `<camel>` | domain, camelCase | `wellness` |
| `<domain-kebab>` | domain, kebab-case | `wellness` |
| `<DomainPascal>` | domain, PascalCase | `Wellness` |
| `<domainCamel>` | domain, camelCase | `wellness` |
| `<sf-kebab>` | sub-feature, kebab-case | `rewards` |
| `<SfPascal>` | sub-feature, PascalCase | `Rewards` |
| `<sfCamel>` | sub-feature, camelCase | `rewards` |
| `<DOMAIN_TAG>` | domain, UPPER_SNAKE constant in `Tags` | `WELLNESS` |
| `<SF_CONSTANT>` | sub-feature, UPPER_SNAKE constant in `DeepLinks` | `REWARDS` |

When the domain and sub-feature are the same word (e.g. domain `wellness`, no distinct sub-feature), all domain and sf tokens resolve to the same values.

## File and Folder Naming Rules

| Target | Convention | Example |
| :--- | :--- | :--- |
| Folders | `kebab-case` | `spending-accounts` |
| `.ts` files | `kebab-case` | `wellness-api.ts`, `data-registry.ts` |
| Class names | `PascalCase` | `WellnessAPI`, `MedicalAccumsUtils` |
| Interface / type / enum names | `PascalCase` | `WellnessFixtures`, `SourceSystem` |
| Variable and function names | `lowerCamelCase` | `wellnessFixtures`, `getWellnessApi` |
| Fixture type export | `<Pascal>Fixtures` | `WellnessFixtures` |
| Fixture const export | `<camel>Fixtures` | `wellnessFixtures` |
| Test data const | `<camel>Data` or `<sfCamel>Default` | `wellnessData`, `rewardsDefault` |

## Multi-word Derivation Examples

| Domain input | `kebab` | `Pascal` | `camel` |
| :--- | :--- | :--- | :--- |
| `spending-accounts` | `spending-accounts` | `SpendingAccounts` | `spendingAccounts` |
| `profile` | `profile` | `Profile` | `profile` |
| `notifications` | `notifications` | `Notifications` | `notifications` |
