import { execa } from 'execa';
import chalk from 'chalk';
import ora from 'ora';
import type { SoftwarePackage } from './types.js';

export async function checkHomebrew(): Promise<boolean> {
  try {
    await execa('which', ['brew']);
    return true;
  } catch {
    return false;
  }
}

export async function installHomebrew(): Promise<void> {
  const spinner = ora('Installing Homebrew...').start();
  try {
    await execa('bash', [
      '-c',
      '/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"',
    ], { stdio: 'inherit' });
    spinner.succeed('Homebrew installed successfully');
  } catch (error) {
    spinner.fail('Failed to install Homebrew');
    throw error;
  }
}

export async function isPackageInstalled(pkg: SoftwarePackage): Promise<boolean> {
  try {
    if (pkg.type === 'formula') {
      const { stdout } = await execa('brew', ['list', '--formula', pkg.brew]);
      return stdout.includes(pkg.brew);
    } else {
      const { stdout } = await execa('brew', ['list', '--cask', pkg.brew]);
      return stdout.includes(pkg.brew);
    }
  } catch {
    return false;
  }
}

export async function checkInstalledPackages(packages: SoftwarePackage[]): Promise<{
  installed: SoftwarePackage[];
  notInstalled: SoftwarePackage[];
}> {
  const spinner = ora('Checking installed packages...').start();
  const installed: SoftwarePackage[] = [];
  const notInstalled: SoftwarePackage[] = [];

  for (const pkg of packages) {
    const isInstalled = await isPackageInstalled(pkg);
    if (isInstalled) {
      installed.push(pkg);
    } else {
      notInstalled.push(pkg);
    }
  }

  spinner.stop();
  return { installed, notInstalled };
}

export async function installPackage(pkg: SoftwarePackage): Promise<boolean> {
  const spinner = ora(`Installing ${pkg.name}...`).start();
  try {
    const args = ['install'];
    if (pkg.type === 'cask') {
      args.push('--cask');
    }
    args.push(pkg.brew);

    await execa('brew', args, { stdio: 'pipe' });
    spinner.succeed(`${pkg.name} installed successfully`);
    return true;
  } catch (error) {
    spinner.fail(`Failed to install ${pkg.name}`);
    console.error(chalk.red(`Error: ${error}`));
    return false;
  }
}
