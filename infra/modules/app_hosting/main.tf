# The App Hosting backend of apps/web and its custom domain.

terraform {
  required_providers {
    google-beta = {
      source = "hashicorp/google-beta"
    }
  }
}

resource "google_firebase_app_hosting_backend" "web" {
  provider         = google-beta
  project          = var.project_id
  location         = var.location
  backend_id       = var.backend_id
  app_id           = var.web_app_id
  service_account  = var.service_account_email
  serving_locality = "GLOBAL_ACCESS"
  # Selects apps/web/apphosting.<environment>.yaml, which holds the settings of the environment.
  environment = var.environment
}

resource "google_firebase_app_hosting_domain" "custom_domain" {
  provider  = google-beta
  project   = var.project_id
  location  = var.location
  backend   = google_firebase_app_hosting_backend.web.backend_id
  domain_id = var.domain_name
}
