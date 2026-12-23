output "bucket_name" {
  description = "Images storage bucket name"
  value       = google_storage_bucket.images.name
}

output "bucket_url" {
  description = "Images storage bucket URL"
  value       = google_storage_bucket.images.url
}
