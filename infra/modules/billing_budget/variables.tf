variable "billing_account_id" {
  description = "The GCP billing account ID"
  type        = string
}

variable "project_id" {
  description = "GCP project ID"
  type        = string
}

variable "project_number" {
  description = "GCP numeric project number"
  type        = string
}

variable "budget_amount" {
  description = "Monthly budget limit in currency units"
  type        = number
  default     = 20
}

variable "currency_code" {
  description = "Currency code"
  type        = string
  default     = "EUR"
}

