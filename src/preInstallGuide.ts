import { input } from '@inquirer/prompts';
import chalk from 'chalk';

export async function showPreInstallGuide(instructions: string[]) {
  console.log(chalk.bold.cyan('\n📋 Pre-Installation Guide\n'));
  console.log(chalk.white('Please complete the following manual steps before proceeding:\n'));

  for (let i = 0; i < instructions.length; i++) {
    console.log(chalk.bold.yellow(`Step ${i + 1} of ${instructions.length}:`));
    console.log(chalk.white(instructions[i]));

    await input({
      message: chalk.gray('Press Enter when you have completed this step...'),
      default: '',
    });

    console.log(chalk.green('✓ Step completed\n'));
  }

  console.log(chalk.bold.green('✨ Pre-installation steps completed!\n'));
}
