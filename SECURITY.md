# Security policy

## Report a vulnerability privately

Send a minimal report to [hello@nddstudio.in](mailto:hello@nddstudio.in) with the subject “NDD UI security”. Include the affected file or CLI version, the environment, the potential impact and a minimal reproduction using synthetic data. If more detail is sensitive, request a private follow-up channel first.

Do not include passwords, tokens, customer data, unredacted logs or unrelated files. Avoid public issues for vulnerabilities. Test only in an environment you own or have permission to use.

## Scope and versions

Reports about the current main branch, component source, generated registry and installer are welcome. The project is in early development and has no fixed support window or response-time guarantee. For a provider issue, use the security contact of the affected provider.

## Using the installer

Review the package source and use a reviewed commit for repeatable installs. Use `--dry-run` to inspect planned writes. Work from the intended project directory, review the resulting diff and keep local changes backed up. The installer refuses to replace a modified file.

Installed files become part of your project. There are no background updates. Review later changes and merge fixes into your own copy.
