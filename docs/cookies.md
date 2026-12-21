# Cookies and local storage

**Draft for review · 21 December 2026**

This page covers the NDD UI playground and documentation built from this repository.

## Browser storage

The app sets no cookies and has no advertising or analytics scripts. It uses local storage for four features in this browser.

| Key | Purpose | How to clear |
| --- | --- | --- |
| `nddui-theme` | Light or dark appearance | Change the theme or clear site data |
| `nddui-language` | JSX or TSX code preference | Switch languages or clear site data |
| `nddui-saved` | IDs of bookmarked examples | Remove each bookmark or clear site data |
| `nddui-recent` | Up to four recent preview or guide IDs for quick links | Choose Clear recent pages in search or clear site data |

These values stay in the browser until changed or cleared. Search terms are filtered locally. Custom preview settings live in memory. Shared component links can include color, density, speed, pause state, language and preview width. Theme Studio keeps design settings and the selected sample in the page URL.

Your browser may keep cached files and browsing history, including the documentation URL. To remove them, use your browser’s history and site data controls. Clearing those records does not remove source files from a project.

## Other services

Following a link to GitHub, npm or NDD Studio opens a separate service. Vercel hosts the public playground. The [Vercel Privacy Notice](https://vercel.com/legal/privacy-notice) describes its practices. A service or hosting provider may use its own cookies, logs or access controls. Review its notices before entering personal information. See [GitHub’s privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) and [npm’s privacy policy](https://docs.npmjs.com/policies/privacy/).

## Installer files

The CLI creates only the selected TSX or JSX files and required parent directories. It has no NDD tracking identifier, background process or preferences file. Your shell history, Git repository and package manager can retain commands, downloads and file history independently.

To remove a component, first remove its imports and usage, then delete its file after reviewing your edits. For privacy questions see the [privacy notice](privacy.md).
