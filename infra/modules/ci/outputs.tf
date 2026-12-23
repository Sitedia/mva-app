output "workload_identity_provider" {
  description = "The provider of Workload Identity Federation, workload_identity_provider of the workflow"
  value       = google_iam_workload_identity_pool_provider.github.name
}

output "deployer_email" {
  description = "The service account of the deployment, service_account of the workflow"
  value       = google_service_account.deployer.email
}
