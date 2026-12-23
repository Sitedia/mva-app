terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.0"
    }
  }
}

resource "google_monitoring_notification_channel" "contact_email" {
  project      = var.project_id
  display_name = "Contact form email"
  type         = "email"

  labels = {
    email_address = var.contact_email
  }
}

resource "google_monitoring_alert_policy" "contact_message" {
  project      = var.project_id
  display_name = "New contact form message"
  combiner     = "OR"

  conditions {
    display_name = "Contact message received in Cloud Logging"

    condition_matched_log {
      filter = "jsonPayload.event=\"contact_message_received\""

      label_extractors = {
        message_id = "EXTRACT(jsonPayload.id)"
        language   = "EXTRACT(jsonPayload.language)"
      }
    }
  }

  alert_strategy {
    notification_rate_limit {
      period = "300s"
    }
    auto_close = "1800s"
  }

  notification_channels = [google_monitoring_notification_channel.contact_email.name]

  documentation {
    mime_type = "text/markdown"
    content   = "Un nouveau message a été reçu depuis le formulaire de la page Qui suis-je.\n\nLire le message dans Firestore : https://console.firebase.google.com/project/${var.project_id}/firestore/databases/-default-/data/~2Fcontact_messages"
  }
}
