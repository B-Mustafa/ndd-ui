# Privacy notice

**Draft for review · 21 December 2026**

This notice describes the code in NDD Studio’s open-source NDD UI repository, its bundled playground and command-line installer. It also covers interactions with maintainers. A third-party website using a component controls its own data practices. Separately hosted prototypes and future commercial services are outside this notice.

## What happens when you use NDD UI

| Activity | Information involved | Purpose and storage |
| --- | --- | --- |
| Try a component | Motion preferences, canvas size, pointer position, selected settings and menu state | The browser uses these values to render the example. The demo keeps them in memory. Shared preview links include the chosen settings in the requested URL. |
| Design a theme | Accent, surface, font, radius, spacing and example | The editor puts these values in the URL. A copied link or page request can include them. The sample shop takes no orders. |
| Read documentation | Requested page path | Your browser can keep the URL in its history. |
| Browse and save examples | Theme, JSX or TSX preference, bookmarked IDs and up to four recent example or guide IDs | Local storage in this browser makes these choices available on later visits. The app does not upload the stored list. |
| Run the installer | Component names, selected directory, whether a source directory exists and the contents of conflicting target files | The CLI checks local paths, compares existing files and writes the components you request. It sends no project contents to NDD Studio. |
| Download source or tools | Requests to GitHub, npm or another registry that your tools use | Providers handle downloads, caching and service security according to their policies. |
| Open an issue or pull request | Public profile, submitted text, commits, attachments and any details you include | Maintainers use these to review changes, diagnose problems and preserve project history. |
| Email NDD Studio | Sender address, message and any attachments | Used to respond to your question, resolve reports and maintain a record of the conversation. |

The demo does not include NDD analytics, advertising trackers, account creation or payment forms. The CLI uses its bundled catalog. It has no runtime telemetry, remote update check or package installation step of its own. Fetching it with `npx` is a separate network operation.

## Providers and data access

When you use GitHub or npm, those providers can process network and account data such as your IP address, requested URL, client details and timestamps. Their storage and processing may occur in other countries. See the [GitHub General Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) and [npm Privacy Policy](https://docs.npmjs.com/policies/privacy/).

Public contributions are available to other people. Messages to NDD Studio pass through email service providers and may be reviewed by maintainers handling the request. Vercel hosts the public playground and documentation. Requests include the page path and network information such as IP address and browser headers. Vercel may keep access or security logs. See the [Vercel Privacy Notice](https://vercel.com/legal/privacy-notice). The repository does not configure a hosted logging or retention service.

## Retention and control

Playground controls reset on reload or use settings provided by the URL. Clear recent pages from search, remove bookmarks from Saved or clear the browser’s site data. Installed components remain in your project until you change or delete them. Your package manager can retain downloads and command logs. See the [cookies and storage policy](cookies.md).

Public contributions may remain in Git history, forks, caches and backups even after an original post is edited. Email is kept as needed to handle the request, resolve disputes or comply with applicable obligations. This project does not specify a fixed mailbox deletion schedule.

## Requests and complaints

For access, correction, deletion or another privacy request, email [hello@nddstudio.in](mailto:hello@nddstudio.in) with the subject “NDD UI privacy”. Include the relevant URL or approximate message date and describe the requested change. Do not send a password, access token or identity document. Please avoid public issues for privacy requests.

Depending on applicable law, you may have rights to object to or restrict processing, withdraw consent where relied on, request a portable copy or raise a complaint with an appropriate authority. We may need to verify that a request concerns your information. For information managed independently by GitHub or npm, contact the relevant provider as well.

## Changes

This version describes the current free project. Review the notice again before enabling a new host, analytics, user accounts, payments or other data collection.
