output "database_name" {
  description = "Firestore database name"
  value       = google_firestore_database.default.name
}

output "location_id" {
  description = "Firestore database location ID"
  value       = google_firestore_database.default.location_id
}

