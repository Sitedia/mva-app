variable "project_id" {
  description = "The GCP project ID"
  type        = string
}

variable "host" {
  description = "Domain of the site, called by the uptime check"
  type        = string
}

variable "web_service" {
  description = "Cloud Run service of the App Hosting backend"
  type        = string
}

variable "notification_channel" {
  description = "Resource name of the Cloud Monitoring notification channel"
  type        = string
}
