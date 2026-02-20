# Mac Software Installer

An interactive CLI tool for installing software on macOS using Homebrew.

## Features

- **Interactive Selection**: Choose which software packages to install using an interactive checkbox menu
- **Smart Detection**: Automatically checks if software is already installed
- **Homebrew Management**: Detects and offers to install Homebrew if not present
- **Progress Indicators**: Shows spinners and status for each installation
- **Post-Installation Scripts**: Run custom bash commands after package installation
- **Installation Summary**: Provides a clear summary of successful and failed installations
- **Customizable**: Easy to add your own software packages and bash scripts

## Prerequisites

- macOS
- Node.js (v18 or higher)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Build the project:
```bash
npm run build
```

## Usage

Run the installer:
```bash
npm start
```

Or run in development mode:
```bash
npm run dev
```

## Customizing Software List

Edit the `SOFTWARE_LIST` array in `src/index.ts` to add or remove software packages:

```typescript
const SOFTWARE_LIST = [
  { name: 'Git', brew: 'git', type: 'formula' },
  { name: 'Visual Studio Code', brew: 'visual-studio-code', type: 'cask' },
  // Add your own packages here
];
```

### Package Types

- **formula**: Command-line tools and libraries (e.g., git, node, python)
- **cask**: GUI applications (e.g., visual-studio-code, google-chrome, docker)

### Finding Brew Package Names

Search for packages on Homebrew:
```bash
brew search <package-name>
```

Or visit: https://formulae.brew.sh/

## Customizing Post-Installation Scripts

After packages are installed, you can run custom bash commands. Edit the `POST_INSTALL_SCRIPTS` array in `src/postInstallScripts.ts`:

```typescript
export const POST_INSTALL_SCRIPTS: BashCommand[] = [
  {
    description: 'Update npm to latest version',
    script: 'npm install -g npm@latest'
  },
  {
    description: 'Install global TypeScript',
    script: 'npm install -g typescript'
  },
  {
    description: 'Configure Git aliases',
    script: 'git config --global alias.co checkout && git config --global alias.br branch'
  },
];
```

### Script Properties

- **description**: A user-friendly description shown in the selection menu
- **script**: The bash command to execute (can include `&&` to chain commands)

### Important Notes

- Scripts run sequentially in the order they're defined
- Each script waits for the previous one to complete successfully
- Users can select which scripts to run via an interactive checkbox
- Failed scripts are logged but don't stop execution of remaining scripts

## How It Works

1. Checks if Homebrew is installed (offers to install if missing)
2. Scans your system to see which packages are already installed
3. Presents an interactive menu of available packages
4. Installs selected packages one by one
5. Runs optional post-installation bash scripts (user-selectable)
6. Handles git repository cloning
7. Shows a summary of successful and failed installations

## Example Output

```
🚀 Mac Software Installer

✓ Homebrew is installed

Already installed:
  ✓ Git
  ✓ Node.js

Available software to install:

? Select software to install
  ◯ Python
  ◉ Docker
  ◉ Visual Studio Code
  ◯ PostgreSQL

You selected:
  • Docker
  • Visual Studio Code

? Proceed with installation? Yes

📦 Starting installation...

✓ Docker installed successfully
✓ Visual Studio Code installed successfully

📊 Installation Summary:

✓ Successfully installed:
  • Docker
  • Visual Studio Code

⚙️  Post-Installation Scripts

The following bash commands are available to run:

? Select scripts to run
  ◉ Update npm to latest version
  ◉ Install global TypeScript
  ◯ Configure Git aliases

You selected:
  • Update npm to latest version
  • Install global TypeScript

? Proceed with running these scripts? Yes

🔧 Running scripts...

✓ Update npm to latest version - completed
✓ Install global TypeScript - completed

📊 Script Execution Summary:

✓ Successfully executed:
  • Update npm to latest version
  • Install global TypeScript

✨ Done!
```

## Troubleshooting

### Homebrew Installation Fails
If Homebrew installation fails, you can install it manually:
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

### Package Installation Fails
- Check if the package name is correct using `brew search <package-name>`
- Some packages require additional permissions or manual steps
- Check the Homebrew logs for detailed error messages

## License

MIT
