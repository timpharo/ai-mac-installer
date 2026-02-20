import { input } from '@inquirer/prompts';
import chalk from 'chalk';

export async function showPostInstallGuide(instructions: string[]) {
  console.log(chalk.bold.cyan('\n📋 Post-Installation Guide\n'));
  console.log(chalk.white('Please complete the following setup steps:\n'));

  for (let i = 0; i < instructions.length; i++) {
    console.log(chalk.bold.yellow(`Step ${i + 1} of ${instructions.length}:`));
    console.log(chalk.white(instructions[i]));

    await input({
      message: chalk.gray('Press Enter to continue to the next step...'),
      default: '',
    });

    console.log(chalk.green('✓ Step acknowledged\n'));
  }

  console.log(chalk.bold.green('✨ Post-installation guide completed!\n'));
}
