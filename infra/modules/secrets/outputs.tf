output "secret_ids" {
  description = "IDs of the secrets"
  value       = [for secret in google_secret_manager_secret.secrets : secret.secret_id]
}
