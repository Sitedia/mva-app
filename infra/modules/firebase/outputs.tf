output "web_app_id" {
  description = "Firebase Web App ID"
  value       = google_firebase_web_app.default.app_id
}

output "api_key" {
  description = "Firebase Web API Key"
  value       = data.google_firebase_web_app_config.default.api_key
  sensitive   = true
}

output "auth_domain" {
  description = "Firebase Auth Domain"
  value       = data.google_firebase_web_app_config.default.auth_domain
}

output "storage_bucket" {
  description = "Firebase Default Storage Bucket from Web App config"
  value       = lookup(data.google_firebase_web_app_config.default, "storage_bucket", null)
}

