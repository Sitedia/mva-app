output "authorized_domains" {
  description = "Configured authorized domains for Firebase Auth"
  value       = google_identity_platform_config.default.authorized_domains
}

