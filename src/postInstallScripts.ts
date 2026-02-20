import { checkbox, confirm } from '@inquirer/prompts';
import { execa } from 'execa';
import chalk from 'chalk';
import ora from 'ora';
import type { BashCommand } from './types.js';

export async function runPostInstallScripts(scripts: BashCommand[]): Promise<void> {
  if (scripts.length === 0) {
    return;
  }

  console.log(chalk.bold.cyan('\n⚙️  Post-Installation Scripts\n'));
  console.log(chalk.white('The following bash commands are available to run:\n'));

  // Let user select which scripts to run
  const selectedScripts = await checkbox({
    message: 'Select scripts to run (use space to select, enter to confirm)',
    choices: scripts.map((cmd, index) => ({
      name: cmd.description,
      value: index,
    })),
  });

  if (selectedScripts.length === 0) {
    console.log(chalk.yellow('\nNo scripts selected.\n'));
    return;
  }

  // Show selected scripts
  const scriptsToRun = selectedScripts.map(index => scripts[index]);
  console.log(chalk.cyan('\nYou selected:'));
  scriptsToRun.forEach(cmd => console.log(chalk.white(`  • ${cmd.description}`)));

  // Confirm execution
  const shouldProceed = await confirm({
    message: '\nProceed with running these scripts?',
    default: true,
  });

  if (!shouldProceed) {
    console.log(chalk.yellow('\nScript execution cancelled.\n'));
    return;
  }

  // Execute scripts sequentially
  console.log(chalk.cyan('\n🔧 Running scripts...\n'));
  const results = {
    successful: [] as string[],
    failed: [] as string[],
  };

  for (const cmd of scriptsToRun) {
    const spinner = ora(cmd.description).start();
    try {
      // Run the bash command and wait for it to complete
      await execa('bash', ['sudo', '-c', cmd.script], { stdio: 'pipe' });
      spinner.succeed(`${cmd.description} - completed`);
      results.successful.push(cmd.description);
    } catch (error) {
      spinner.fail(`${cmd.description} - failed`);
      console.error(chalk.red(`Error: ${error instanceof Error ? error.message : String(error)}`));
      results.failed.push(cmd.description);
    }
  }

  // Display summary
  console.log(chalk.bold.cyan('\n📊 Script Execution Summary:\n'));
  if (results.successful.length > 0) {
    console.log(chalk.green('✓ Successfully executed:'));
    results.successful.forEach(desc => console.log(chalk.green(`  • ${desc}`)));
  }
  if (results.failed.length > 0) {
    console.log(chalk.red('\n✗ Failed to execute:'));
    results.failed.forEach(desc => console.log(chalk.red(`  • ${desc}`)));
  }
  console.log();
}
