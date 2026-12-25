resource "google_firebase_project" "default" {
  provider = google-beta
  project  = var.project_id
}

resource "google_apikeys_key" "web_key" {
  count = length(var.allowed_referrers) > 0 ? 1 : 0

  provider     = google-beta
  project      = var.project_id
  name         = "web-key-${var.project_id}"
  display_name = "Web API Key for ${var.app_display_name}"

  restrictions {
    browser_key_restrictions {
      allowed_referrers = var.allowed_referrers
    }

    # The site uses this public key to sign in only: its account calls, and the renewal of its session.
    api_targets {
      service = "identitytoolkit.googleapis.com"
    }
    api_targets {
      service = "securetoken.googleapis.com"
    }
  }

  depends_on = [google_firebase_project.default]
}

resource "google_firebase_web_app" "default" {
  provider     = google-beta
  project      = var.project_id
  display_name = var.app_display_name
  api_key_id   = length(google_apikeys_key.web_key) > 0 ? google_apikeys_key.web_key[0].uid : null

  depends_on = [google_firebase_project.default]
}

data "google_firebase_web_app_config" "default" {
  provider   = google-beta
  project    = var.project_id
  web_app_id = google_firebase_web_app.default.app_id

  depends_on = [google_firebase_web_app.default]
}
