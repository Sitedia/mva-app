# Security

## Report a vulnerability

Please report it privately, never in an issue: open the tab **Security** of this repository, then **Report a
vulnerability**. Without a GitHub account, write through the [contact page](https://ma-voiture-amenagee.fr/contact) of the
site, without the details, and ask for a private way to send them.

Say where the problem is, how to reproduce it, and what it lets someone do. One person maintains this project: expect a
first answer within a week. There is no bug bounty.

## What is in scope

- The site `https://ma-voiture-amenagee.fr` and the code of this repository, in its last version only.
- An assistant that can be made to reveal the data of a reader, to act for someone else, or to escape its rules of safety.

An answer of the assistant that is only wrong isn't a vulnerability.

Four values of this repository look like secrets and are public by design:

- `apps/web/public/28f2b42a788b520c73775a4434147f59.txt`, the key of [IndexNow](https://www.indexnow.org), which the
  protocol asks a site to publish;
- the key of the Firebase web app in `apps/web/.env.development`, which names the project and gives no right;
- the project key of PostHog in `apps/web/apphosting.yaml` and `apps/functions/.env.std-mva-prod`, which every browser
  receives and which only sends events;
- the digest of the administrator key in `apps/functions/vitest.config.ts`, which only the tests use.

## Rules for a test

- Test on your own account and your own data.
- No load test, no scan of the whole site, no denial of service: the site is small, and its readers would lose it.
- If you reach the data of someone else, stop, and say so.

The rules that the code follows are in the
[security specification](docs/project/security/backend-security-specification.md).
