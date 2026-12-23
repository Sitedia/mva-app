variable "project_id" {
  description = "The GCP project ID"
  type        = string
}

variable "github_repository" {
  description = "The repository whose workflows may deploy, as owner/name"
  type        = string
}

variable "github_refs" {
  description = "The branch or the tags that may deploy, as a regular expression (RE2)"
  type        = string
}

variable "acts_as_emails" {
  description = "The service accounts that the deployment acts as, by role"
  type        = map(string)
}
