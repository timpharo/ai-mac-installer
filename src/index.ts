#!/usr/bin/env node

import { checkbox, confirm } from '@inquirer/prompts';
import chalk from 'chalk';
import { SOFTWARE_LIST, PRE_INSTALL_INSTRUCTIONS, POST_INSTALL_INSTRUCTIONS, POST_INSTALL_SCRIPTS } from './types.js';
import {
  checkHomebrew,
  installHomebrew,
  checkInstalledPackages,
  installPackage,
} from './packageManager.js';
import { handleGitCloning } from './gitManager.js';
import { showPreInstallGuide } from './preInstallGuide.js';
import { showPostInstallGuide } from './postInstallGuide.js';
import { runPostInstallScripts } from './postInstallScripts.js';

async function main() {
  console.log(chalk.bold.cyan('\n🚀 Mac Software Installer\n'));

  // Show pre-installation guide
  if (PRE_INSTALL_INSTRUCTIONS.length > 0) {
    await showPreInstallGuide(PRE_INSTALL_INSTRUCTIONS);
  }

  // Check if Homebrew is installed
  const hasHomebrew = await checkHomebrew();
  if (!hasHomebrew) {
    console.log(chalk.yellow('Homebrew is not installed on your system.'));
    const shouldInstall = await confirm({
      message: 'Would you like to install Homebrew now?',
      default: true,
    });

    if (shouldInstall) {
      await installHomebrew();
    } else {
      console.log(chalk.red('\nHomebrew is required. Exiting.'));
      process.exit(1);
    }
  } else {
    console.log(chalk.green('✓ Homebrew is installed\n'));
  }

  // Check which packages are already installed
  const { installed, notInstalled } = await checkInstalledPackages(SOFTWARE_LIST);

  if (installed.length > 0) {
    console.log(chalk.green('\nAlready installed:'));
    installed.forEach(pkg => console.log(chalk.gray(`  ✓ ${pkg.name}`)));
  }

  if (notInstalled.length === 0) {
    console.log(chalk.green('\n🎉 All software packages are already installed!'));

    // Still offer git cloning
    await handleGitCloning();
    console.log(chalk.bold.green('\n✨ Done!\n'));
    return;
  }

  // Select packages to install
  console.log(chalk.cyan('\nAvailable software to install:\n'));
  const selectedPackages = await checkbox({
    message: 'Select software to install (use space to select, enter to confirm)',
    choices: notInstalled.map(pkg => ({
      name: pkg.name,
      value: pkg.brew,
    })),
  });

  if (selectedPackages.length === 0) {
    console.log(chalk.yellow('\nNo software selected.'));

    // Still offer git cloning
    await handleGitCloning();
    console.log(chalk.bold.green('\n✨ Done!\n'));
    return;
  }

  // Confirm installation
  const packagesToInstall = notInstalled.filter(pkg =>
    selectedPackages.includes(pkg.brew)
  );

  console.log(chalk.cyan('\nYou selected:'));
  packagesToInstall.forEach(pkg => console.log(chalk.white(`  • ${pkg.name}`)));

  const shouldProceed = await confirm({
    message: '\nProceed with installation?',
    default: true,
  });

  if (!shouldProceed) {
    console.log(chalk.yellow('\nInstallation cancelled.'));

    // Still offer git cloning
    await handleGitCloning();
    console.log(chalk.bold.green('\n✨ Done!\n'));
    return;
  }

  // Install selected packages
  console.log(chalk.cyan('\n📦 Starting installation...\n'));
  const results = {
    successful: [] as string[],
    failed: [] as string[],
  };

  for (const pkg of packagesToInstall) {
    const success = await installPackage(pkg);
    if (success) {
      results.successful.push(pkg.name);
    } else {
      results.failed.push(pkg.name);
    }
  }

  // Display summary
  console.log(chalk.bold.cyan('\n📊 Installation Summary:\n'));
  if (results.successful.length > 0) {
    console.log(chalk.green('✓ Successfully installed:'));
    results.successful.forEach(name => console.log(chalk.green(`  • ${name}`)));
  }
  if (results.failed.length > 0) {
    console.log(chalk.red('\n✗ Failed to install:'));
    results.failed.forEach(name => console.log(chalk.red(`  • ${name}`)));
  }

  // Run post-installation scripts
  await runPostInstallScripts(POST_INSTALL_SCRIPTS);

  // Handle git repository cloning
  await handleGitCloning();

  // Show post-installation guide
  if (POST_INSTALL_INSTRUCTIONS.length > 0) {
    await showPostInstallGuide(POST_INSTALL_INSTRUCTIONS);
  }

  console.log(chalk.bold.green('\n✨ Done!\n'));
}

main().catch(error => {
  console.error(chalk.red('An error occurred:'), error);
  process.exit(1);
});
