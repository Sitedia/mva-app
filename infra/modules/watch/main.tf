# DEC-407: the watch of the site. It reads the logs, which hold the addresses of the visitors: it has an account of its
# own, so that the functions admin and site gain no right on them.

resource "google_service_account" "watch" {
  project      = var.project_id
  account_id   = "mva-watch"
  display_name = "Cloud Functions of the watch"
}

locals {
  watch_project_roles = [
    "roles/logging.viewer", # the requests of the CDN and of Cloud Run
    "roles/datastore.user", # its totals; IAM has no role on a single collection
    "roles/logging.logWriter",
  ]
}

resource "google_project_iam_member" "watch" {
  for_each = toset(local.watch_project_roles)

  project = var.project_id
  role    = each.key
  member  = "serviceAccount:${google_service_account.watch.email}"
}

# SEC-44: the digest of the key of its MCP server, which it alone reads. Its value is added by hand (infra/README.md,
# section 4.5).
resource "google_secret_manager_secret" "key_digest" {
  project   = var.project_id
  secret_id = "WATCH_KEY_DIGEST"

  replication {
    auto {}
  }
}

resource "google_secret_manager_secret_iam_member" "accessor" {
  project   = var.project_id
  secret_id = google_secret_manager_secret.key_digest.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.watch.email}"
}
