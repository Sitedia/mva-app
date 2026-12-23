# The media bucket: the images of the articles (SEC-06).
# No public access and no CORS rule: the site reads an image by its name through its proxy (IMG-01),
# and the function admin writes only through signed upload URLs (PUB-07).

terraform {
  required_providers {
    google = {
      source = "hashicorp/google"
    }
    google-beta = {
      source = "hashicorp/google-beta"
    }
  }
}

resource "google_storage_bucket" "images" {
  name                        = var.bucket_name
  project                     = var.project_id
  location                    = var.location
  uniform_bucket_level_access = true
  public_access_prevention    = "enforced"
  force_destroy               = false
}

# Links the bucket to Firebase, so that the closed rules of storage.rules apply to it.
resource "google_firebase_storage_bucket" "images" {
  provider  = google-beta
  project   = var.project_id
  bucket_id = google_storage_bucket.images.name
}

# The site reads an image by its name, without listing the bucket.
resource "google_storage_bucket_iam_member" "image_reader" {
  bucket = google_storage_bucket.images.name
  role   = "roles/storage.legacyObjectReader"
  member = "serviceAccount:${var.reader_email}"
}

# The function admin checks the images, and signs their upload URLs.
resource "google_storage_bucket_iam_member" "image_writer" {
  bucket = google_storage_bucket.images.name
  role   = "roles/storage.objectUser"
  member = "serviceAccount:${var.writer_email}"
}
