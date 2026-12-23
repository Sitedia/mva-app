output "firebase_web_app_id" {
  description = "ID of the Firebase web app"
  value       = module.firebase.web_app_id
}

output "media_bucket" {
  description = "Name of the media bucket (MEDIA_BUCKET of apps/web)"
  value       = module.storage.bucket_name
}

output "functions_service_account" {
  description = "Service account of the functions"
  value       = module.iam.functions_email
}

output "apphosting_service_account" {
  description = "Service account of apps/web, invoker of the function site"
  value       = module.iam.apphosting_email
}

output "app_hosting_backend_uri" {
  description = "Default URL of the App Hosting backend"
  value       = module.app_hosting.backend_uri
}

output "app_hosting_custom_domain" {
  description = "Custom domain of the site"
  value       = module.app_hosting.domain_name
}

output "ci_workload_identity_provider" {
  description = "DEC-279: workload_identity_provider of the workflow of the deployment"
  value       = module.ci.workload_identity_provider
}

output "ci_deployer_email" {
  description = "DEC-279: service_account of the workflow of the deployment"
  value       = module.ci.deployer_email
}
