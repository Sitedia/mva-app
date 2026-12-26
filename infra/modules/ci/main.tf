# DEC-279: the deployment from GitHub Actions, without a key: the workflow of the repository proves who it is with its
# OIDC token, which the pool of Workload Identity Federation exchanges for the service account of the deployment. Only
# the branch or the tags that deploy this environment may use it (DEC-393).

resource "google_iam_workload_identity_pool" "github" {
  project                   = var.project_id
  workload_identity_pool_id = "github"
  display_name              = "GitHub Actions"
}

resource "google_iam_workload_identity_pool_provider" "github" {
  project                            = var.project_id
  workload_identity_pool_id          = google_iam_workload_identity_pool.github.workload_identity_pool_id
  workload_identity_pool_provider_id = "github"
  display_name                       = "GitHub Actions"
  attribute_mapping = {
    "google.subject"       = "assertion.sub"
    "attribute.repository" = "assertion.repository"
    "attribute.ref"        = "assertion.ref"
  }
  attribute_condition = "assertion.repository == '${var.github_repository}' && assertion.ref.matches('^(${var.github_refs})$')"
  oidc {
    issuer_uri = "https://token.actions.githubusercontent.com"
  }
}

resource "google_service_account" "deployer" {
  project      = var.project_id
  account_id   = "mva-deployer"
  display_name = "Deployment from GitHub Actions"
}

locals {
  # What `firebase deploy` needs for the rules, the functions, and App Hosting.
  deployer_roles = [
    "roles/firebaserules.admin",      # Firestore and Storage rules
    "roles/cloudfunctions.admin",     # the functions
    "roles/cloudscheduler.admin",     # the schedules of the watch
    "roles/run.admin",                # the Cloud Run services of the functions of the second generation
    "roles/cloudbuild.builds.editor", # the builds of the functions and of apps/web
    "roles/artifactregistry.admin",   # the images, and the cleanup policy of their repository
    "roles/firebaseapphosting.admin", # the builds and rollouts of apps/web
    "roles/storage.admin",            # the buckets of the sources of App Hosting
    "roles/secretmanager.viewer",     # checks the secrets of the functions
    "roles/serviceusage.serviceUsageConsumer",
    "roles/serviceusage.serviceUsageViewer",
    "roles/firebase.viewer",
  ]
}

resource "google_project_iam_member" "deployer" {
  for_each = toset(local.deployer_roles)
  project  = var.project_id
  role     = each.key
  member   = "serviceAccount:${google_service_account.deployer.email}"
}

# It acts as the accounts that it deploys and builds with, and as no other.
resource "google_service_account_iam_member" "acts_as" {
  for_each           = var.acts_as_emails
  service_account_id = "projects/${var.project_id}/serviceAccounts/${each.value}"
  role               = "roles/iam.serviceAccountUser"
  member             = "serviceAccount:${google_service_account.deployer.email}"
}

resource "google_service_account_iam_member" "github" {
  service_account_id = google_service_account.deployer.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.github.name}/attribute.repository/${var.github_repository}"
}
