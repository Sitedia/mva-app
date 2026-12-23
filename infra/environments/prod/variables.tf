# The values of an environment, all set in its terraform.tfvars. No variable has a default that belongs to one
# environment (ENV-04).

variable "project_id" {
  description = "The GCP project ID"
  type        = string
}

variable "project_number" {
  description = "The GCP project number"
  type        = string
}

variable "region" {
  description = "Region of the functions, Firestore, and the media bucket"
  type        = string
}

variable "app_hosting_region" {
  description = "Region of the App Hosting backend"
  type        = string
}

variable "app_hosting_backend_id" {
  description = "ID of the App Hosting backend"
  type        = string
}

variable "app_hosting_environment" {
  description = "Name of the App Hosting environment, which selects apps/web/apphosting.<environment>.yaml"
  type        = string
}

variable "app_display_name" {
  description = "Display name of the Firebase web app"
  type        = string
}

variable "domain_name" {
  description = "Custom domain of the site"
  type        = string
}

variable "local_development" {
  description = "Whether localhost may use the browser API key and the sign-in (DEV only)"
  type        = bool
}

variable "firestore_delete_protection" {
  description = "Whether the Firestore database is protected against deletion"
  type        = bool
}

variable "dns_project_id" {
  description = "Project that hosts the Cloud DNS zone"
  type        = string
}

variable "dns_managed_zone" {
  description = "Name of the Cloud DNS zone"
  type        = string
}

variable "dns_ip_address" {
  description = "A record of the domain, given by App Hosting when the domain is added"
  type        = string
}

variable "dns_txt_records" {
  description = "TXT records of the domain: the fah-claim=... given by App Hosting, and the other verifications it keeps"
  type        = list(string)
}

variable "billing_account_id" {
  description = "Billing account of the project"
  type        = string
}

variable "budget_amount" {
  description = "Monthly budget in EUR"
  type        = number
}

variable "google_client_id" {
  description = "OAuth client ID of the Google sign-in"
  type        = string
}

variable "contact_email" {
  description = "Email address notified by Cloud Monitoring when a contact form message is received"
  type        = string
}

variable "github_refs" {
  description = "The branch or the tags of the repository that deploy this environment, as a regular expression"
  type        = string
}
