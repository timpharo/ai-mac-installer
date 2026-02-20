export interface SoftwarePackage {
  name: string;
  brew: string;
  type: 'formula' | 'cask';
}

export interface BashCommand {
  description: string;
  script: string;
}

export const PRE_INSTALL_INSTRUCTIONS: string[] = [
  `
    Gitlab SSH key: https://booking.atlassian.net/wiki/x/3gNcGQ
    NOTE: You may need to exit this wizard and auth using SSH before you continue
  `,
  'Claude code: https://booking.atlassian.net/wiki/x/GoCQHw',
];

export const SOFTWARE_LIST: SoftwarePackage[] = [
  { name: 'Zsh', brew: 'zsh', type: 'formula' },
  { name: 'Git', brew: 'git', type: 'formula' },
  { name: 'Maven', brew: 'maven', type: 'formula' },
  { name: 'Kube CTL', brew: 'kubernetes-cli', type: 'formula' },
  { name: 'NVM', brew: 'nvm', type: 'formula' },
  { name: 'Docker', brew: 'docker', type: 'cask' },
  { name: 'Jetbrains Toolbox', brew: 'jetbrains-toolbox', type: 'cask' },
  { name: 'IntelliJ Ultimate', brew: 'intellij-idea', type: 'cask' },
  { name: 'Datagrip', brew: 'datagrip', type: 'cask' },
];

export const POST_INSTALL_SCRIPTS: BashCommand[] = [
  {
    description: 'NVM install 20',
    script: 'nvm install 20 && node -v && npm -v'
  },
  {
    description: 'Clone company MVN settings',
    script: 'curl -o ~/.m2/settings.xml https://bplatform.pages.booking.com/infra/settings.xml'
  },
  {
    description: 'Update npm to use JFROG',
    script: 'npm adduser && npm whoami'
  },
  {
    description: 'Update ZSHRC',
    script: '[ -s "/opt/homebrew/opt/nvm/nvm.sh" ] && \. "/opt/homebrew/opt/nvm/nvm.sh" && [ -s "/opt/homebrew/opt/nvm/etc/bash_completion.d/nvm" ] && \. "/opt/homebrew/opt/nvm/etc/bash_completion.d/nvm"'
  },
  {
    description: 'Update npm to latest version',
    script: 'npm install -g npm@latest'
  },
];

export const POST_INSTALL_INSTRUCTIONS: string[] = [
  `Configure Git with your name and email:
    git config --global user.name "Your Name"\n
    git config --global user.email "your.email@example.com"
  `,
  `Configure IntelliJ IDEA:\n
  - Open IntelliJ IDEA\n
  - Set up your JDK
  - Install required plugins\n
  `,
  `Run the following in another terminal window:\n
  - npm adduser
  - npm whoami # if succeeded you'll see your nickname
  `,
  `Install Java Corretto: https://docs.booking.com/java/faq/which_java.html`,
  `Install bk tool\n
     - Follow: https://gitlab.com/booking-com/devtools/bk/-/blob/master/INSTALLING.md#macos-linux-and-windows-subsystem-for-linux-wsl\n

     - Run - bk auth:login\n
     - Install required bk plugins:\n
          - bk plugins:install @bookingcom/cloud\n
          - bk plugins:install @bookingcom/sd\n
          - bk plugins:install @bookingcom/deploy\n
          - bk plugins:install @bookingcom/java\n
  `,
  `
    Install helm: https://docs.booking.com/kubernetes/integrations/artifactory-helm.html#install-helm-on-macos
  `,
  `
    Follow local dev setup guide here https://booking.atlassian.net/wiki/spaces/MPPLTF/pages/959021197/Developer+Setup+Guide
  `,
  `Manually clone any personal learning git projects into another workspace..... e.g dashing`
];
