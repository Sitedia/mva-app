output "backend_uri" {
  description = "Default URL of the App Hosting backend"
  value       = google_firebase_app_hosting_backend.web.uri
}

output "domain_name" {
  description = "Custom domain of the site"
  value       = google_firebase_app_hosting_domain.custom_domain.domain_id
}
