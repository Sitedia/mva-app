variable "project_id" {
  description = "The GCP project ID"
  type        = string
}

variable "location" {
  description = "Region of the App Hosting backend"
  type        = string
}

variable "backend_id" {
  description = "ID of the App Hosting backend"
  type        = string
}

variable "web_app_id" {
  description = "ID of the Firebase web app"
  type        = string
}

variable "service_account_email" {
  description = "Service account that runs apps/web"
  type        = string
}

variable "domain_name" {
  description = "Custom domain of the site"
  type        = string
}

variable "environment" {
  description = "Name of the App Hosting environment, which selects apps/web/apphosting.<environment>.yaml"
  type        = string
}
