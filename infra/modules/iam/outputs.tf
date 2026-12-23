output "functions_email" {
  description = "Service account of the functions"
  value       = google_service_account.functions.email
}

output "apphosting_email" {
  description = "Service account of apps/web on App Hosting"
  value       = google_service_account.apphosting.email
}
