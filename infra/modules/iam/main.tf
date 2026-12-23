# The service accounts and their project roles (technical architecture, section 7).
# The roles on one resource only (the media bucket, the secrets) are granted by the module of that resource.

resource "google_service_account" "functions" {
  project      = var.project_id
  account_id   = "mva-functions"
  display_name = "Cloud Functions admin and site"
}

locals {
  functions_project_roles = [
    "roles/datastore.user",         # Firestore
    "roles/aiplatform.user",        # embeddings and Gemini
    "roles/discoveryengine.viewer", # the Ranking API (discoveryengine.rankingConfigs.rank)
    "roles/firebaseauth.admin",     # session cookies, revocation, account deletion
    "roles/logging.logWriter",
  ]
}

resource "google_project_iam_member" "functions" {
  for_each = toset(local.functions_project_roles)

  project = var.project_id
  role    = each.key
  member  = "serviceAccount:${google_service_account.functions.email}"
}

# The function admin signs the upload URLs of the images with its own identity (PUB-07).
resource "google_service_account_iam_member" "functions_sign_blob" {
  service_account_id = google_service_account.functions.name
  role               = "roles/iam.serviceAccountTokenCreator"
  member             = "serviceAccount:${google_service_account.functions.email}"
}

# The identity of apps/web on App Hosting. It may call the function site (set in the code of the function)
# and read the images (storage module), nothing else.
resource "google_service_account" "apphosting" {
  project      = var.project_id
  account_id   = "firebase-app-hosting-compute"
  display_name = "Firebase App Hosting Compute Service Account"
}

resource "google_project_iam_member" "apphosting_runner" {
  project = var.project_id
  role    = "roles/firebaseapphosting.computeRunner"
  member  = "serviceAccount:${google_service_account.apphosting.email}"
}

# The build of the functions runs as the default Compute account, which Google creates with the role Editor. It keeps
# the role of a build only (DEC-392). Editor is removed by hand from the two default accounts of a new project, this
# one and `<project>@appspot`, which nothing uses: see infra/README.md.
data "google_project" "current" {
  project_id = var.project_id
}

resource "google_project_iam_member" "functions_build" {
  project = var.project_id
  role    = "roles/cloudbuild.builds.builder"
  member  = "serviceAccount:${data.google_project.current.number}-compute@developer.gserviceaccount.com"
}

moved {
  from = google_service_account.apphosting_sa
  to   = google_service_account.apphosting
}
