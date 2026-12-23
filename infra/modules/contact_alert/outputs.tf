output "notification_channel_name" {
  description = "Resource name of the Cloud Monitoring email notification channel"
  value       = google_monitoring_notification_channel.contact_email.name
}

output "alert_policy_name" {
  description = "Resource name of the Cloud Monitoring log-based alert policy"
  value       = google_monitoring_alert_policy.contact_message.name
}
