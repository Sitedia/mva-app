# The secrets of the functions and of apps/web (SEC-10). OpenTofu creates the secrets, never their values:
# the values are added by hand (infra/README.md, section 4.5).

resource "google_secret_manager_secret" "secrets" {
  for_each = toset(var.secret_ids)

  project   = var.project_id
  secret_id = each.key

  replication {
    auto {}
  }
}

resource "google_secret_manager_secret_iam_member" "accessor" {
  for_each = google_secret_manager_secret.secrets

  project   = var.project_id
  secret_id = each.value.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${var.accessor_email}"
}

# DEC-391: the secrets that apps/web reads too. App Hosting reads the secret at the rollout, and pins its version.
locals {
  web_members = {
    accessor        = { role = "roles/secretmanager.secretAccessor", email = var.web_accessor_email }
    viewer          = { role = "roles/secretmanager.viewer", email = var.web_accessor_email }
    version_manager = { role = "roles/secretmanager.secretVersionManager", email = "service-${var.project_number}@gcp-sa-firebaseapphosting.iam.gserviceaccount.com" }
  }
  web_grants = merge([
    for secret_id in var.web_secret_ids : {
      for name, member in local.web_members : "${secret_id}-${name}" => merge(member, { secret_id = secret_id })
    }
  ]...)
}

resource "google_secret_manager_secret_iam_member" "web" {
  for_each = local.web_grants

  project   = var.project_id
  secret_id = google_secret_manager_secret.secrets[each.value.secret_id].secret_id
  role      = each.value.role
  member    = "serviceAccount:${each.value.email}"
}
