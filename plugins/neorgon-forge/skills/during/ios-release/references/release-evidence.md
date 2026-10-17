# Release evidence

Use the parts relevant to the requested stage. Store durable evidence in the app's
existing release documentation; keep raw logs, contact details and signing files ignored.

## Binary and testing

Read packaged Info.plists for the app and every extension: bundle ID, marketing
version, build number, minimum OS and device family. Check the exact shared resources
when the app bundles another repository. A framework need not use the app's version.

Archive paths should identify the version/build; preserve previous evidence instead
of overwriting it. Export signing can be appropriate when automatic development
signing cannot create a profile for a team without a registered device. Follow the
project's proven workflow, then inspect the resulting distribution profiles and
entitlements. Never fix a signing failure by changing the app's identity.

A successful Xcode upload only means Apple accepted the package. Check processing,
export-compliance state, beta localization and internal group assignment separately.
If processing is still running, say so and preserve the uploaded build ID.

## Listing and declarations

- Capture current UI on supported devices. Use Apple's current screenshot dimension
  table, keep originals, record hashes, and upload in a deliberate order per locale.
- Check name/subtitle/description/keyword limits and every feature claim against the
  binary. A selected custom voice does not prove that every sentence has that voice.
- Verify support/privacy URLs return the intended content publicly, without a login.
- Read code, SDKs, permissions, content and network behavior before drafting App Privacy
  or age-rating answers. Local-only handling, optional platform services, support email
  and websites are distinct flows. A general dictionary can contain mature vocabulary.
- Keep review contact details private. A public support alias can forward to a personal
  inbox; the alias and Apple's review contact serve different audiences.
- Territories, store metadata localizations and app interface languages are independent.
  English can ship in Latin America without a separate app or location tracking.
- Rights, trader status, agreements and tax/banking obligations are app/account-specific.
  Surface unresolved declarations with the exact place to complete them.

## Current authoritative references

Check the live pages for the current release rather than freezing requirements here.

- [Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)
- [Platform version fields and private review contact](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information/)
- [App Privacy](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/)
- [Age-rating values](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/)
- [Localization](https://developer.apple.com/help/app-store-connect/manage-app-information/localize-app-information/)
- [Availability](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/manage-availability-for-your-app-on-the-app-store/)
- [Asset uploads](https://developer.apple.com/documentation/appstoreconnectapi/uploading-assets-to-app-store-connect)
- [API specification](https://developer.apple.com/documentation/appstoreconnectapi/)
