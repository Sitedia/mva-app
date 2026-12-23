variable "project_id" {
  description = "The GCP project ID"
  type        = string
}

variable "location_id" {
  description = "Firestore database location"
  type        = string
}

variable "delete_protection" {
  description = "Whether the database is protected against deletion"
  type        = bool
}
