variable "project_id" {
  description = "The GCP project ID"
  type        = string
}

variable "secret_ids" {
  description = "IDs of the secrets"
  type        = list(string)
}

variable "accessor_email" {
  description = "Service account that reads the secrets: the one of the functions"
  type        = string
}

variable "project_number" {
  description = "The number of the project, which names the service agent of App Hosting"
  type        = string
}

variable "web_secret_ids" {
  description = "IDs of the secrets that apps/web reads too"
  type        = list(string)
}

variable "web_accessor_email" {
  description = "Service account of apps/web on App Hosting"
  type        = string
}
