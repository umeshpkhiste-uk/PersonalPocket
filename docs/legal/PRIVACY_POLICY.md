# Privacy Policy

**PersonalPocket** · Effective date: 29 November 2026

PersonalPocket ("the app", "we", "us") is a personal vault developed by Umesh Khiste. It stores your credentials, banking, investment and loan records, notes, keys, IDs and licences. This policy explains what happens to that information. In short: **it stays on your device, encrypted, and we never receive it.**

## 1. Summary

- We have **no servers, accounts or cloud sync** for your vault. We cannot see, recover, sell or share your records.
- Everything you save is **encrypted on your device** with a key derived from your PIN.
- The app contains **no analytics, advertising, tracking or crash-reporting** code.
- Your records leave the device only when **you** export a backup and choose where to send it.

## 2. Information you store in the app

You choose what to enter. This can include usernames and passwords, account and card numbers, investment and loan details, identity document numbers, software licence keys, notes, and any categories or custom fields you create. The app also saves your settings: session timeout, theme, screenshot protection and fingerprint unlock.

We do not collect any of this. It is stored only on your device, as described below.

## 3. How your information is stored and protected

- **Your PIN is never stored.** It is stretched with PBKDF2 (SHA-256) into a 256-bit key, which encrypts your vault with AES. The app keeps only a random salt and a one-way check value, so it can tell whether a PIN is correct.
- **On Android and iOS**, the encrypted vault sits in the app's private storage. The salt, the check value and (if you turn it on) the fingerprint unlock key are kept in the system's secure storage (Android Keystore / iOS Keychain).
- **On the web version**, the encrypted vault is kept in your browser's storage on that computer. While the vault is unlocked, a temporary session key is kept in the browser tab's session storage. This means a page refresh doesn't lock you out before your session timeout. The key is cleared when you lock the vault or close the tab, or when the timeout passes.
- The vault locks automatically after the session timeout you choose in Settings.

## 4. Fingerprint and Face ID

If you enable fingerprint unlock, your device's operating system checks your fingerprint or face. The app only receives a "success" or "failure" result. **Your biometric data never reaches the app** and is never stored or sent by it.

## 5. Backups

Backups are created only when you tap **Backup Vault**. Each backup file is encrypted with the PIN you had at that time. You choose where to save or send the file, for example your own cloud drive, email or computer. That destination's own privacy terms then apply. Anyone who has both the file and that PIN can open it, so keep both private.

## 6. Network use

The app never sends your vault records over the internet. On Android and iOS it works fully offline. The web version is downloaded from our hosting provider, Vercel. Like any website host, Vercel may briefly log standard technical request data, such as IP address, browser type and time of request, to deliver and secure the site. These logs never include your vault contents, which exist only in your browser.

## 7. Permissions

- **Biometrics (fingerprint / Face ID):** only to unlock the vault, if you turn it on.
- **Screen capture protection:** when "Hide in Screenshots" is on, the app blocks screenshots and recent-apps previews while your vault is unlocked.
- **Sharing:** only when you export a backup.

The app does not request access to your location, contacts, camera, microphone, photos or SMS.

## 8. Sharing and selling

We do not sell, rent, trade or share personal information with anyone, because we never receive it.

## 9. Data retention and deletion

Your data stays on your device until you delete it. You can delete:

- a single item, from that item's page;
- a whole category, with the bin icon on its card;
- **everything**, with Settings → Delete All Data;
- everything on a phone, by uninstalling the app;
- everything on the web, by clearing this site's browser data.

Deleted data cannot be recovered unless you kept a backup.

## 10. Your rights

Data-protection laws give you rights over your personal data. These include India's Digital Personal Data Protection Act 2023, the EU/UK GDPR and the California CCPA/CPRA. They cover the right to access, correct, delete and port it. Because your data is held only by you, on your device, you can do all of this directly in the app: view and edit items, delete them, and export a backup. We hold no copy to give you or to erase.

## 11. Children

PersonalPocket is not directed at children under 13, or the minimum age in your country. We do not knowingly collect information from anyone, including children.

## 12. Security

We use established encryption, but no method is perfect. Your vault is only as safe as your PIN and your device. Choose a PIN that others can't guess, keep your device's operating system up to date, and don't share backup files.

## 13. Changes to this policy

If we change this policy, we will update the effective date above and publish the new version at the same address. If the changes are significant, we will also mention them in the app's release notes.

## 14. Contact

Questions about this policy: **umeshpkhiste@gmail.com**
