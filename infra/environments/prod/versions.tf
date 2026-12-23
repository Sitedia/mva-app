terraform {
  required_version = ">= 1.9.0"

  # ENV-02: the state lives in a versioned bucket of the environment (infra/README.md, section 4.2).
  backend "gcs" {
    bucket = "std-mva-prod-tofu-state"
  }

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.12"
    }
    google-beta = {
      source  = "hashicorp/google-beta"
      version = "~> 8.12"
    }
  }
}

# The quota project of the API calls is the project itself, as the API keys API requires.
provider "google" {
  project               = var.project_id
  region                = var.region
  user_project_override = true
  billing_project       = var.project_id
}

provider "google-beta" {
  project               = var.project_id
  region                = var.region
  user_project_override = true
  billing_project       = var.project_id
}
