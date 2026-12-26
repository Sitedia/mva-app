variable "project_id" {
  description = "The GCP project ID"
  type        = string
}

variable "services" {
  description = "List of GCP services / APIs to enable"
  type        = list(string)
  default = [
    "serviceusage.googleapis.com",
    "cloudresourcemanager.googleapis.com",
    "apikeys.googleapis.com",
    "firebase.googleapis.com",
    "firestore.googleapis.com",
    "storage.googleapis.com",
    "firebasestorage.googleapis.com",
    "identitytoolkit.googleapis.com",
    "cloudfunctions.googleapis.com",
    "cloudscheduler.googleapis.com", # DEC-407: the schedules of the watch
    "run.googleapis.com",
    "cloudbuild.googleapis.com",
    "artifactregistry.googleapis.com",
    "secretmanager.googleapis.com",
    "iamcredentials.googleapis.com", # signBlob, for the signed upload URLs of PUB-07
    "iam.googleapis.com",            # DEC-279: the pool of Workload Identity Federation of the deployment
    "sts.googleapis.com",            # DEC-279: the tokens of GitHub Actions exchanged for Google tokens
    "aiplatform.googleapis.com",
    "discoveryengine.googleapis.com",
    "firebaseapphosting.googleapis.com",
    "billingbudgets.googleapis.com",
    "logging.googleapis.com",
    "monitoring.googleapis.com",
  ]
}

