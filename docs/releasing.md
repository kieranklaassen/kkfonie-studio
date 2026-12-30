# Releasing

For the maintainer. A release takes one merge and one approval. Nothing is on npm yet, so do [the first version](#the-first-version) once, by hand.

## A release

Each push to `main` starts the workflow `.github/workflows/release.yml`. It opens or updates the pull request "chore: version packages (merging it publishes to npm)", with the next version and the changelog made from the changesets.

1. On that pull request, press "Approve workflows to run". CI and Site don't start by themselves, because a workflow opened it.
2. Merge it once both pass.
3. Open the new run of the workflow [`Release`](https://github.com/kieranklaassen/kkfonie-studio/actions/workflows/release.yml) and approve the environment `npm`. The package goes to npm, and the commit gets a tag and a release on GitHub.

Hold other pushes to `main` between 1 and 2. A push makes the pull request anew, and its checks wait again.

A changeset that breaks something is a **minor** bump and starts with `**Breaking:**`. [The changesets page](../.changeset/README.md) says how to write one.

The workflow opens the pull request only when Settings > Actions > General > "Allow GitHub Actions to create and approve pull requests" is on.

### When it fails

- `announce` fails: press "Re-run failed jobs". "Re-run all jobs" doesn't help, because npm has the version already.
- It still fails, because npm's answer got lost or `main` changed a workflow in the meantime: run `gh release create v<version> --target <commit>`. If GitHub asks for it, first run `gh auth refresh -s workflow`.
- `publish` ends with `ENEEDAUTH`: npm doesn't trust the workflow any more. See [trust](#when-the-trust-expired).
- Nobody approves within 30 days: the run fails, and the next push starts a new one.

npm never takes the same version twice. Fix a bad release with the next one.

## The first version

npm only takes a release from a workflow for a package it already has. So publish the first version by hand. Don't merge the version pull request before step 6.

1. **Your npm account.** Log in at [npmjs.com](https://www.npmjs.com/login) as `kieranklaassen`, because the package name starts with it. Turn on two-factor authentication.

2. **The environment at GitHub.** [Make one](https://github.com/kieranklaassen/kkfonie-studio/settings/environments/new) named `npm`. Under "Required reviewers" add `kieranklaassen`, and leave "Prevent self-review" off. Under "Deployment branches and tags" choose "Selected branches and tags" and add `main`. Without these two rules, anyone who can push a branch can publish.

3. **Four lines, in one sitting.** The login lasts two hours. Run them outside a project, with Node 22.22.2, 24.15 or 26 and later. `<commit>` is the first ten characters of the newest commit on `main` that passed CI. All forty characters make npm 12.2.3 fail.

   ```sh
   npx -y npm@12 config delete @kieranklaassen:registry
   npx -y npm@12 login
   npx -y npm@12 publish --allow-git=all --ignore-scripts=false github:kieranklaassen/kkfonie-studio#<commit>
   npx -y npm@12 trust github @kieranklaassen/kkfonie-studio --repo kieranklaassen/kkfonie-studio --file release.yml --env npm --allow-publish
   ```

   The third builds the package and prints what it will publish before it asks for approval: about 3,260 files and 31 MB. If it lists far fewer, the build didn't run, so stop with Ctrl-C. Add `--dry-run` to try it first. If it stops with `ETARGET`, try again a few minutes later.

   The fourth lets the workflow publish from then on. Check the names it prints before you approve, because npm doesn't. The trust expires after two days without a release.

4. **The tag.** npm can take some minutes to show the package. If the first line says `E404`, run both again later.

   ```sh
   commit="$(npm view @kieranklaassen/kkfonie-studio@0.2.1 gitHead)"
   gh release create v0.2.1 --repo kieranklaassen/kkfonie-studio --title v0.2.1 --notes "The first version on npm." --target "${commit:?npm does not show 0.2.1 yet}"
   ```

5. **The install lines.** Replace every install from GitHub with `npm install @kieranklaassen/kkfonie-studio@latest`, and drop what the docs say about `--allow-git`, building and memory. Search for `allow-git` in `README.md`, `docs/`, `skills/` and `src/headless/tools/say-game-code.ts`. Then run `node scripts/gen-guide.mjs`.

6. **The version pull request.** Follow [A release](#a-release).

The first version is 0.2.1, because GitHub Packages already has a test version 0.2.0.

### When the trust expired

Log in again, then:

```sh
npx -y npm@12 trust list @kieranklaassen/kkfonie-studio
npx -y npm@12 trust revoke @kieranklaassen/kkfonie-studio --id <id>
```

Run the fourth line of step 3 again, and press "Re-run failed jobs". You can also do it on the package's page at npm, under Settings > Trusted publisher.
