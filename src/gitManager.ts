import { execa } from 'execa';
import chalk from 'chalk';
import ora from 'ora';
import { confirm, input } from '@inquirer/prompts';
import { expandPath, validatePath, createDirectory } from './utils.js';

// Hardcoded list of git repositories to clone
const GIT_REPOSITORIES: string[] = [
  'https://gitlab.com/booking-com/sherlock/reserve.git',
];

export async function isGitInstalled(): Promise<boolean> {
  try {
    await execa('which', ['git']);
    return true;
  } catch {
    return false;
  }
}

async function cloneRepository(repoUrl: string, targetPath: string): Promise<boolean> {
  const repoName = repoUrl.split('/').pop()?.replace('.git', '') || 'repository';
  const spinner = ora(`Cloning ${repoName}...`).start();

  try {
    await execa('git', ['clone', repoUrl], {
      cwd: targetPath,
      stdio: 'pipe'
    });
    spinner.succeed(`${repoName} cloned successfully`);
    return true;
  } catch (error) {
    spinner.fail(`Failed to clone ${repoName}`);
    console.error(chalk.red(`Error: ${error}`));
    return false;
  }
}

export async function handleGitCloning(): Promise<void> {
  console.log(chalk.bold.cyan('\n📦 Git Repository Cloning\n'));

  // Check if Git is installed
  const hasGit = await isGitInstalled();
  if (!hasGit) {
    console.log(chalk.red('Git is not installed. Please install Git first.'));
    return;
  }

  // Ask if user wants to clone repositories
  const wantsToClone = await confirm({
    message: 'Would you like to clone some git repositories?',
    default: false,
  });

  if (!wantsToClone) {
    return;
  }

  // Get target path
  let targetPath = '';
  let validPath = false;

  while (!validPath) {
    targetPath = await input({
      message: 'Enter the path where repositories should be cloned (e.g., ~/projects):',
      default: '~/projects',
    });

    const expandedPath = expandPath(targetPath);
    validPath = validatePath(targetPath);

    if (!validPath) {
      console.log(chalk.red(`\n✗ Path does not exist or is not a directory: ${expandedPath}`));

      const shouldCreate = await confirm({
        message: 'Would you like to create this directory?',
        default: true,
      });

      if (shouldCreate) {
        try {
          createDirectory(expandedPath);
          console.log(chalk.green(`✓ Directory created: ${expandedPath}`));
          validPath = true;
        } catch (error) {
          console.log(chalk.red(`Failed to create directory: ${error}`));
        }
      }
    }
  }

  const expandedPath = expandPath(targetPath);
  console.log(chalk.green(`\n✓ Target path: ${expandedPath}\n`));

  // Use hardcoded repository list
  const repositories = GIT_REPOSITORIES;

  if (repositories.length === 0) {
    console.log(chalk.yellow('\nNo repositories configured.'));
    return;
  }

  // Confirm cloning
  console.log(chalk.cyan('\nRepositories to clone:'));
  repositories.forEach(repo => console.log(chalk.white(`  • ${repo}`)));

  const shouldProceed = await confirm({
    message: '\nProceed with cloning?',
    default: true,
  });

  if (!shouldProceed) {
    console.log(chalk.yellow('\nCloning cancelled.'));
    return;
  }

  // Clone repositories
  console.log(chalk.cyan('\n📥 Starting cloning...\n'));
  const results = {
    successful: [] as string[],
    failed: [] as string[],
  };

  for (const repoUrl of repositories) {
    const success = await cloneRepository(repoUrl, expandedPath);
    if (success) {
      results.successful.push(repoUrl);
    } else {
      results.failed.push(repoUrl);
    }
  }

  // Display summary
  console.log(chalk.bold.cyan('\n📊 Cloning Summary:\n'));
  if (results.successful.length > 0) {
    console.log(chalk.green('✓ Successfully cloned:'));
    results.successful.forEach(repo => console.log(chalk.green(`  • ${repo}`)));
  }
  if (results.failed.length > 0) {
    console.log(chalk.red('\n✗ Failed to clone:'));
    results.failed.forEach(repo => console.log(chalk.red(`  • ${repo}`)));
  }
}
