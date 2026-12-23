output "dns_record_a" {
  description = "A record name"
  value       = google_dns_record_set.app_hosting_a.name
}

output "dns_record_txt" {
  description = "TXT record name"
  value       = google_dns_record_set.app_hosting_txt.name
}

