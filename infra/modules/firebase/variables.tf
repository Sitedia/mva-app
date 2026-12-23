variable "project_id" {
  description = "The GCP project ID"
  type        = string
}

variable "app_display_name" {
  description = "Display name of the Firebase Web App"
  type        = string
}

variable "allowed_referrers" {
  description = "Allowed HTTP referrers for the Web API key restriction"
  type        = list(string)
  default     = []
}


