# Release checklist for maintainers

## Code and distribution

- Run `npm ci`, `npm run check` and `npm pack --dry-run`. Verify that only public registry content ships.
- Test the packed CLI in a clean project, including dry run, repeat install and conflict handling. Compare the output against the committed TSX source.
- Confirm that every distributed component retains the MIT notice. Review licenses for dependencies and any new assets.
- Before a first npm publication, verify control of the package name and publisher account, select the intended version and review the package contents. The public GitHub preview works while `private` remains true.

## Hosted documentation and policies

- Confirm the legal operator, relevant jurisdictions, business contact details and who monitors the privacy and security inbox.
- Verify the actual host, CDN, logging, cookies, analytics, email providers, data recipients, processing locations, retention periods and deletion procedures. Test these against a deployed build. A host may add data collection independently of the source.
- Review the legal basis for each processing purpose, rights and grievance procedures, any age-related requirements, cross-border safeguards and consent controls for the intended audience. Obtain legal review before adopting binding terms.
- Update the notices, record approval and set the effective dates. Keep a copy of prior versions. Recheck whenever a feature or provider changes.
- Before accepting any Pro payments, define the seller, price, taxes, license scope, delivery, eligibility for updates, refunds, cancellations and support. Keep paid source separate from this public repository. Do not put purchase credentials or customer records in the public registry.
