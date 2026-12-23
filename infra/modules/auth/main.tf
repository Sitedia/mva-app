resource "google_identity_platform_config" "default" {
  provider = google-beta
  project  = var.project_id

  sign_in {
    allow_duplicate_emails = false

    # DEC-134: a visitor without an account is identified by a daily digest, never by an anonymous account.
    anonymous {
      enabled = false
    }

    email {
      enabled           = true
      password_required = true
    }

    phone_number {
      enabled = false
    }
  }

  authorized_domains = var.authorized_domains

  multi_tenant {
    allow_tenants = false
  }
}

# The client secret of the Google sign-in lives in Secret Manager (ENV-03). OpenTofu creates the secret, never its
# value: the value is added by hand once (infra/README.md, section 4.3), then read here at each apply.
resource "google_secret_manager_secret" "google_client_secret" {
  project   = var.project_id
  secret_id = "GOOGLE_SIGN_IN_CLIENT_SECRET"

  replication {
    auto {}
  }
}

data "google_secret_manager_secret_version" "google_client_secret" {
  project = var.project_id
  secret  = google_secret_manager_secret.google_client_secret.secret_id
}

resource "google_identity_platform_default_supported_idp_config" "google" {
  provider      = google-beta
  project       = var.project_id
  idp_id        = "google.com"
  enabled       = true
  client_id     = var.google_client_id
  client_secret = data.google_secret_manager_secret_version.google_client_secret.secret_data

  depends_on = [google_identity_platform_config.default]
}

moved {
  from = google_identity_platform_default_supported_idp_config.google[0]
  to   = google_identity_platform_default_supported_idp_config.google
}
