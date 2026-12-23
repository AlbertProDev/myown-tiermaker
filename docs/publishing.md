# Put the app online with GitHub Pages

GitHub Pages hosts the app for free. The site is made of the files of the repository, as they are:
there is nothing to build and no secret to configure.

## Before you start

- With a free GitHub account, the repository must be **public**: everyone can see the files and the whole history,
  including the name and email address of each commit. To hide your address, GitHub offers a private one
  (**Settings → Emails → Keep my email addresses private**). Check the ones already used with `git log --format="%an %ae"`.
- Your tier lists are not part of the repository: they stay in your browser.

## Publish

1. On GitHub, create an empty repository named `myown-tiermaker` (no README, licence or `.gitignore`).
2. In the project folder, replace `YOUR-NAME` with your GitHub user name and run:

   ```
   git remote add origin https://github.com/YOUR-NAME/myown-tiermaker.git
   git push -u origin main
   ```

3. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose the source
   **Deploy from a branch**, the branch **main** and the folder **/ (root)**, then **Save**.
4. After a minute or two, the app is at `https://YOUR-NAME.github.io/myown-tiermaker/`.
5. On the main page of the repository, next to **About**, open the settings (the gear)
   and tick **Use your GitHub Pages website**, so that visitors find the link. If this is your own copy,
   also replace the address in `README.md`.

The app works from any folder, so another repository name is fine too.

## Check

Open the address on a phone and on a computer. Add an image, reload the page: it must still be there.
Then turn on airplane mode and open the app again.

## Update

Push to `main`. The site is updated after a minute or two, and people get the new version the next time they open
the app online. There is no version number to change, and their tier lists are not affected.

If you added, renamed or deleted a file of the app, update `offline-files.json` first
(see [CONTRIBUTING.md](../CONTRIBUTING.md)).

## Change the address

Browsers keep the lists separately for each address. If you rename the repository or your account, or add a custom
domain, visitors will no longer see their lists at the new address. Ask them to export their lists beforehand.

## Take it down

In **Settings → Pages**, unpublish the site. On devices where the app was already used, it keeps opening from its
offline copy, so that nobody loses access to their lists.
