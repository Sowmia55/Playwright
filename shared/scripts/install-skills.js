// @ts-check
'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
// @types/inquirer v9 types don't align with the inquirer v8 CommonJS API, cast to any
const { prompt } = /** @type {any} */ (require('inquirer'));

// __dirname is the script's own directory (shared/scripts/), so walk up two levels
// to reach the project root regardless of where the script is invoked from
const PROJECT_ROOT = path.join(__dirname, '..', '..');

// Where skills live in the repo, and the two possible install destinations
const SKILLS_SOURCE_DIR = path.join(PROJECT_ROOT, '.github', 'skills');
const LOCAL_DEST_DIR = path.join(PROJECT_ROOT, '.cursor', 'skills'); // project-level
const GLOBAL_DEST_DIR = path.join(os.homedir(), '.cursor', 'skills'); // user-level

/**
 * Reads a SKILL.md file and extracts the name and description from its
 * YAML front-matter block (the content between the opening and closing ---).
 *
 * @param {string} skillMdPath
 * @returns {{ name: string, description: string }}
 */
function parseSkillMeta(skillMdPath) {
  const content = fs.readFileSync(skillMdPath, 'utf-8');

  // Isolate everything between the opening "---" and closing "---" fences.
  // ([\s\S]*? matches any character including newlines, lazily, so it stops
  // at the first closing fence rather than consuming the whole file.
  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);

  // If there is no front-matter, fall back to using the folder name
  if (!frontmatterMatch) {
    return { name: path.basename(path.dirname(skillMdPath)), description: '' };
  }

  const frontmatter = frontmatterMatch[1];

  // Pull the value after "name:" on its own line
  const nameMatch = frontmatter.match(/^name:\s*(.+)$/m);
  const name = nameMatch ? nameMatch[1].trim() : path.basename(path.dirname(skillMdPath));

  // Pull the description value - handles both inline and YAML block scalars (> or |)
  // where the actual text is indented on the lines that follow
  const descMatch = frontmatter.match(/^description:\s*[>|]?\s*\n?([\s\S]*?)(?=\n\S|$)/m);
  let description = '';
  if (descMatch) {
    description = descMatch[1]
      .split('\n')
      .map((line) => line.trim())  // strip indentation from each line
      .filter(Boolean)             // drop blank lines
      .join(' ')                   // collapse into a single line
      .substring(0, 80);           // cap length so the prompt stays readable
    if (description.length === 80) description += '...';
  }

  return { name, description };
}

/**
 * Scans the skills source directory and returns a sorted list of all
 * available skills with their display name and description.
 */
function discoverSkills() {
  if (!fs.existsSync(SKILLS_SOURCE_DIR)) {
    console.error(`Skills source directory not found: ${SKILLS_SOURCE_DIR}`);
    process.exit(1);
  }

  return fs
    .readdirSync(SKILLS_SOURCE_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory()) // ignore any loose files at the top level
    .map((entry) => {
      // Each skill folder should contain a SKILL.md; parse it if present
      const skillMdPath = path.join(SKILLS_SOURCE_DIR, entry.name, 'SKILL.md');
      const meta = fs.existsSync(skillMdPath)
        ? parseSkillMeta(skillMdPath)
        : { name: entry.name, description: '' };
      return { folderName: entry.name, ...meta };
    })
    .sort((a, b) => a.name.localeCompare(b.name)); // alphabetical order in the prompt
}

/**
 * Recursively copies a directory from src to dest, creating dest if needed.
 *
 * @param {string} src
 * @param {string} dest
 */
function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });

  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath); // recurse into sub-folders
    } else {
      fs.copyFileSync(srcPath, destPath); // copy individual files
    }
  }
}

/**
 * Copies each chosen skill folder into the destination directory.
 *
 * @param {{ folderName: string, name: string }[]} skills
 * @param {string} destDir
 */
function installSkills(skills, destDir) {
  // Ensure the destination exists before we start copying into it
  fs.mkdirSync(destDir, { recursive: true });

  for (const skill of skills) {
    const src = path.join(SKILLS_SOURCE_DIR, skill.folderName);
    const dest = path.join(destDir, skill.folderName);
    copyDirRecursive(src, dest);
    console.log(`  ✓ Installed "${skill.name}" -> ${dest}`);
  }
}

async function main() {
  console.log('\n🚀 Cursor Skill Installer\n');

  // Build the list of available skills from the source directory
  const skills = discoverSkills();

  if (skills.length === 0) {
    console.log('No skills found in .github/skills.');
    process.exit(0);
  }

  // Step 1 - ask the user which skills they want (multi-select checkbox)
  const { selectedSkills } = await prompt([
    {
      type: 'checkbox',
      name: 'selectedSkills',
      message: 'Which skills would you like to install?',
      loop: false,
      choices: skills.map((skill) => ({
        // Show "name - description" when a description exists, otherwise just the name
        name: skill.description ? `${skill.name} - ${skill.description}` : skill.name,
        value: skill.folderName, // the value passed back is the folder name
        short: skill.name,       // shown in the summary line after selection
      })),
      validate: (answer) => (answer.length > 0 ? true : 'Please select at least one skill.'),
    },
  ]);

  // Map the selected folder names back to full skill objects
  const chosenSkills = skills.filter((s) => selectedSkills.includes(s.folderName));

  // Step 2 - ask whether to install locally (this project) or globally (all projects)
  const { scope } = await prompt([
    {
      type: 'list',
      name: 'scope',
      message: 'Where would you like to install the selected skills?',
      loop: false,
      choices: [
        { name: 'Local - this project only (.cursor/skills/)', value: 'local' },
        { name: 'Global - available to all projects (~/.skills/)', value: 'global' },
      ],
    },
  ]);

  // Resolve the destination path based on the chosen scope
  const destDir = scope === 'local' ? LOCAL_DEST_DIR : GLOBAL_DEST_DIR;
  const label = scope === 'local' ? 'project-local' : 'global';

  console.log(`\nInstalling ${chosenSkills.length} skill(s) ${label}...\n`);
  installSkills(chosenSkills, destDir);

  console.log(`\nDone! ${chosenSkills.length} skill(s) installed to ${destDir}\n`);
}

main().catch((err) => {
  console.error('\nInstallation failed:', err.message ?? err);
  process.exit(1);
});
