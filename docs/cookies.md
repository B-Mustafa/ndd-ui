# Cookies and local storage

**Draft for review · 20 December 2026**

This page covers the NDD UI playground and documentation built from this repository.

## Browser storage

The application sets no cookies and does not write to local storage, session storage or IndexedDB. It has no advertising or analytics scripts. Colors, speed, pause state and button counts live in memory and reset on reload.

Your browser may keep cached files and browsing history, including the documentation URL. To remove them, use your browser’s history and site data controls. Clearing those records does not remove source files from a project.

## Other services

Following a link to GitHub, npm or NDD Studio opens a separate service. Vercel hosts the public playground. The [Vercel Privacy Notice](https://vercel.com/legal/privacy-notice) describes its practices. A service or hosting provider may use its own cookies, logs or access controls. Review its notices before entering personal information. See [GitHub’s privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) and [npm’s privacy policy](https://docs.npmjs.com/policies/privacy/).

## Installer files

The CLI creates only the selected TSX files and required parent directories. It has no NDD tracking identifier, background process or preferences file. Your shell history, Git repository and package manager can retain commands, downloads and file history independently.

To remove a component, first remove its imports and usage, then delete its file after reviewing your edits. For privacy questions see the [privacy notice](privacy.md).
