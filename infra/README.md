# Infrastructure guide

This guide describes the cloud infrastructure of **Ma Voiture Aménagée (MVA
App)**: what OpenTofu manages, what the Firebase CLI deploys, and the manual
steps that no tool automates. The architecture is in
[`docs/project/architecture/technical-architecture.md`](../docs/project/architecture/technical-architecture.md).

The current OpenTofu code predates this guide; section 7 lists what differs.

## 1. Environments

|                                    | DEV                                                    | PROD                     |
| ---------------------------------- | ------------------------------------------------------ | ------------------------ |
| Project                            | `std-mva-dev`                                          | `std-mva-prod`           |
| Domain                             | `dev.ma-voiture-amenagee.fr`                           | `ma-voiture-amenagee.fr` |
| Functions, Firestore, media bucket | `europe-west9`                                         | `europe-west9`           |
| App Hosting                        | `europe-west4`                                         | `europe-west4`           |
| Cloud DNS zone                     | `ma-voiture-amenagee-fr` in the project `infra-506515` | Same                     |

Both environments are built by the same modules; only `terraform.tfvars`
differs (ENV-01).

## 2. What manages what

| Tool                           | Resources                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OpenTofu (`infra/`)            | APIs, Firebase project and web app, Firestore database, its indexes, its vector index on `nodes.embedding`, and its TTL policies on `expireAt`; media bucket, closed, readable by the service account of the web only; Firebase Authentication (email and password, Google); service accounts and IAM roles; Secret Manager secrets (without their values); App Hosting backend and custom domain; DNS records; budget. |
| Firebase CLI (`firebase.json`) | The functions, the security rules of Firestore and Storage (both closed), and the emulators. Never the Firestore indexes (DATA-10).                                                                                                                                                                                                                                                                                     |
| App Hosting                    | The build and the rollout of `apps/web`, from the branch of the environment.                                                                                                                                                                                                                                                                                                                                            |
| Console, by hand               | The values of the secrets, the spend caps (section 5).                                                                                                                                                                                                                                                                                                                                                                  |

## 3. Modules

```text
infra/
├── environments/
│   ├── dev/       main.tf (the same in every environment), variables.tf, outputs.tf, versions.tf, terraform.tfvars.example
│   └── prod/      the same files
└── modules/
    ├── services/        APIs
    ├── firebase/        Firebase project, web app, browser API key
    ├── firestore/       database, indexes, vector index, TTL policies
    ├── storage/         media bucket, read by the web only
    ├── auth/            Identity Platform: email and password, Google
    ├── iam/             service account of the functions and its roles
    ├── secrets/         ADMIN_KEY_DIGEST, VISITOR_DIGEST_SECRET, ADMINISTRATOR_EMAILS
    ├── app_hosting/     backend and custom domain
    ├── dns/             A and TXT records of the domain
    ├── contact_alert/   e-mail for each message of the contact form
    ├── site_alerts/     e-mails when the site fails: down, 5xx, memory, instances, refused keys (production only)
    └── billing_budget/  monthly budget and its alerts
```

## 4. First setup of an environment

### 4.1 Workstation

- OpenTofu 1.13 (`winget upgrade OpenTofu.Tofu`), Google Cloud SDK, Firebase CLI 14 or later,
  Node.js 22, pnpm 10.
- Sign in, and set the quota project (required by the API keys API):

```bash
gcloud auth login
gcloud auth application-default login
gcloud auth application-default set-quota-project std-mva-dev
```

### 4.2 State bucket (once per environment)

```bash
gcloud storage buckets create gs://std-mva-dev-tofu-state --project=std-mva-dev \
  --location=europe-west9 --uniform-bucket-level-access --public-access-prevention
gcloud storage buckets update gs://std-mva-dev-tofu-state --versioning
```

The `gcs` backend of `versions.tf` points to this bucket (ENV-02). The state holds the values
that OpenTofu reads, such as the client secret of the Google sign-in: only the
developer has access to the bucket.

### 4.3 Client secret of the Google sign-in (once per environment)

The secret lives in Secret Manager, never in a file (ENV-03). OpenTofu creates
the secret `GOOGLE_SIGN_IN_CLIENT_SECRET` and reads its latest version at each
apply. On a new environment, add its value between the first apply of the
module `auth` and the full apply:

```bash
cd infra/environments/dev
tofu init
tofu apply -target=module.auth.google_secret_manager_secret.google_client_secret
printf '%s' '<client secret of the Google sign-in>' \
  | gcloud secrets versions add GOOGLE_SIGN_IN_CLIENT_SECRET --data-file=- --project=std-mva-dev
```

To change the secret, add a new version, then apply.

### 4.4 Apply

```bash
cd infra/environments/dev
tofu init
tofu plan
tofu apply
```

When the plan enables an API, apply it alone first (`tofu apply -target=module.services`), then plan again: with an
API pending, OpenTofu puts off the reads of the project, and replaces for nothing the role that builds the functions.

`terraform.tfvars` holds no secret; copy it from `terraform.tfvars.example`.
Commit `.terraform.lock.hcl`.

### 4.5 Secrets of the functions

```bash
# The administrator key. Keep it in the password manager, and give it to the corpus as RAG_ADMIN_KEY.
key=$(openssl rand -hex 32)
printf '%s' "$key" | sha256sum | cut -d' ' -f1 | tr -d '\n' \
  | gcloud secrets versions add ADMIN_KEY_DIGEST --data-file=- --project=std-mva-dev

# The key of the visitor digests. Nobody needs to read it.
openssl rand -hex 32 | tr -d '\n' \
  | gcloud secrets versions add VISITOR_DIGEST_SECRET --data-file=- --project=std-mva-dev
```

The key of the watch (SEC-44) is made like the administrator key, with the secret `WATCH_KEY_DIGEST`, before the
first deployment that has the function `watch`: without a value, the deployment of the functions fails.

The accounts of the administrators, separated by commas (`ADMINISTRATOR_EMAILS`), are added the same way, before the
first deployment; apps/web and the function `site` read them, and a new version needs a deployment of both.

The addresses that may open DEV (SEC-43), separated by commas, an IPv6 network written `2001:db8:1:2::/64`. App
Hosting pins the version of a secret: deploy apps/web after each change, for example when the box of the author gets
another address. Production doesn't read this secret.

```bash
curl -4 -s https://checkip.amazonaws.com | tr -d '\n' \
  | gcloud secrets versions add ALLOWED_ADDRESSES --data-file=- --project=std-mva-dev
```

A new version of `ADMIN_KEY_DIGEST`, followed by
`firebase deploy --only functions:admin --project <env>`, rotates the
administrator key (SEC-02): the deployment pins the version of the secret.

The local functions (`functions:serve`) read these secrets of DEV from Secret
Manager, with the credentials of the developer: there is no local key (SEC-12).

The reading key (SEC-42) is made the same way, with the secret `READING_KEY_DIGEST`; an agent that only reads the
journal of the visitors receives it instead of the administrator key.

### 4.5 bis Roles of the default accounts

Google gives the role Editor to two accounts of a new project. OpenTofu grants the build role that the first one needs
(`modules/iam`); remove Editor from both, once the functions are applied:

```bash
number=$(gcloud projects describe <project> --format 'value(projectNumber)')
for account in "$number-compute@developer" "<project>@appspot"; do
  gcloud projects remove-iam-policy-binding <project> --role roles/editor --condition None \
    --member "serviceAccount:$account.gserviceaccount.com"
done
```

### 4.6 Deploy

From the root of the repository:

```bash
firebase deploy --only firestore:rules,storage --project dev
firebase deploy --only functions --project dev
firebase deploy --only apphosting:mva-web-dev --project dev
```

`firebase.json` names no environment: the rules of Storage are deployed to
the targets `media` and `default`, which `.firebaserc` maps to the buckets of
each project, and `firebase.json` lists the App Hosting backend of each
environment, of which the command deploys one. The command uploads every
file of the repository that `.gitignore` doesn't ignore, tracked or not: a
folder that holds another copy of the repository, such as a worktree, makes
the build fail on projects defined twice, so it stays under an ignored path
(`.claude/` for the worktrees of Claude Code). Once the repository is
connected to App Hosting, a push to the branch of the environment deploys the
web.

GitHub deploys both environments (DEC-393), with `.github/workflows/deploy.yml`: a push to `main` deploys DEV, and a tag
`v<major>.<minor>.<patch>` deploys the production, rules and functions first, then apps/web. A push that only changes
`docs/`, `infra/`, or Markdown deploys nothing.

```bash
# A version: a commit of main, already seen on DEV.
git tag v1.4.0 && git push origin v1.4.0
# Back to an earlier version. The data stay as they are.
gh workflow run deploy.yml --ref v1.3.0
```

Before the tag, a pull request adds the section of the version to `CHANGELOG.md`: a tag without it is refused before
anything is deployed. Once the version is online, the workflow creates its GitHub release from that section.

A fix that can't wait for the work under way on `main` starts from the tag, on a branch `release/1.4`, gets the tag
`v1.4.1`, and is brought back to `main` the same day.

The workflow signs in to Google without a key, through the pool of Workload Identity Federation of `infra/modules/ci`,
which accepts `main` on DEV and the tags on PROD, as the service account `mva-deployer`. Its roles are those of
`firebase deploy`; a missing one fails the workflow with the permission it lacks, to add to the module. The commands above
serve to try a branch on DEV; the production is never deployed by hand, except when GitHub is down.

## 5. Spend caps (by hand)

The budget of OpenTofu sends alerts; it doesn't stop anything. In the
Firebase console of each project, under **Project settings → Usage and
billing → Details and settings**, set a monthly cap for Vertex AI, Cloud Run
(App Hosting), and Cloud Run functions. No provider sets these caps yet
(SEC-32).

## 6. Checks after a deployment

| Check                    | Command                                                                                       | Expected                                |
| ------------------------ | --------------------------------------------------------------------------------------------- | --------------------------------------- |
| Site                     | `curl -I https://dev.ma-voiture-amenagee.fr`                                                  | `200`                                   |
| `admin` without a key    | `curl -X POST https://europe-west9-std-mva-dev.cloudfunctions.net/admin/queries/list-events`  | `401`                                   |
| `site` from the internet | `curl -X POST https://europe-west9-std-mva-dev.cloudfunctions.net/site/queries/list-articles` | `403`                                   |
| Firestore closed         | A read with the client SDK from a browser console                                             | `permission-denied`                     |
| Bucket closed            | `curl -I https://storage.googleapis.com/std-mva-dev-media/<name>.webp`                        | `401` or `403`                          |
| Image through the site   | `curl -I https://dev.ma-voiture-amenagee.fr/images/<name>.webp`                               | `200`, `image/webp`                     |
| Vector index             | `gcloud firestore indexes composite list --project=std-mva-dev`                               | The index on `nodes.embedding`, `READY` |
| Corpus                   | `python scripts/publish_site.py --dry-run` in `mva-documents`                                 | The summary, no error                   |

After each version put in production, two checks more, asked by the developer (2026-12-23):

- **Léo answers:** open a page of the site with `?cf=claude`, ask a question from the page, and read the answer and the
  console of the browser. A page that answers 200 says nothing of the chat.
- **The function `site` has no peak:** compare its requests (`run.googleapis.com/request_count`, by 10 minutes) with those
  of the hours before and of the day before. A deployment empties the caches, so a crawler that passes at that moment
  reaches the function on each page. Look at it before the tag too: during a peak, the version waits.

## 7. State of the environments

DEV was realigned with this guide on 2026-11-05. PROD was set up from it on
the same day.

| Subject                                             | State                                                                                                    | Next step                                 |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Service account of the functions                    | `admin` and `site` run as `mva-functions` since 2026-11-05.                                              | None.                                     |
| APIs of App Check, reCAPTCHA, and Firebase AI Logic | Still enabled, no longer managed: OpenTofu never disables an API. App Check enforces nothing.            | Disable them by hand if they stay unused. |
| Settings of apps/web                                | The backend has the environment `dev` since 2026-11-05: App Hosting adds `apps/web/apphosting.dev.yaml`. | None.                                     |
| Secrets of the functions                            | `ADMIN_KEY_DIGEST` and `VISITOR_DIGEST_SECRET` have their first version, read by `admin` and `site`.     | None.                                     |
| PROD                                                | Applied on 2026-11-05; its A and TXT records, created before, were imported into its state.              | None.                                     |

The A and TXT records of the domain are values of `terraform.tfvars`, given
by App Hosting when the domain is added: reading them from the status of the
domain would delete the records when that status changes. `dns_txt_records`
also keeps the other TXT values of the domain that App Hosting lists without
asking to remove them, such as `google-site-verification` of Search Console
on `ma-voiture-amenagee.fr`: the record set holds every TXT value of its name.
