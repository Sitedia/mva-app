variable "project_id" {
  description = "The GCP project ID"
  type        = string
}

variable "authorized_domains" {
  description = "Domains allowed to sign in"
  type        = list(string)
}

variable "google_client_id" {
  description = "OAuth client ID of the Google sign-in"
  type        = string
}
