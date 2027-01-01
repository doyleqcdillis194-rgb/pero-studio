# Contributing to Pero Studio

Try the sample novel before testing with a manuscript. Export a copy of important work first.

## Report a problem

Open an issue with your operating system, build version, Windows or browser edition, steps to reproduce, what you expected and what actually happened. For layout problems, include your display resolution and scaling. For audio problems, include the scene name. Use the sample novel for screenshots. Keep personal writing, local profiles, credentials and real backup files out of issues.

## Propose a change

1. Fork the project and create a branch for one change.
2. Run `npm ci` with Node.js 24. The editor lives in `src`, the build in `tools` and the Windows host in `desktop`.
3. Add a regression test under `checks`. Use generated text and temporary browser profiles.
4. Run `npm run check`. For Windows host changes, run the isolated native test in the README.
5. Explain the user-visible effect, test results and any storage changes in the pull request.

Keep the offline build self-contained. Avoid background requests, telemetry and any silent change to an existing book. Preserve compatibility with exported books. Include attribution and permission details for new assets.
