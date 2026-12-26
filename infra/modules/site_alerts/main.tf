terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.0"
    }
  }
}

# DEC-406: the alerts of an emergency only. A threshold is set above what a normal day of December 2026 shows, so that a
# message always asks for a look.

locals {
  dashboard = "https://console.cloud.google.com/run/detail/europe-west4/${var.web_service}/metrics?project=${var.project_id}"
  web_logs  = "https://console.cloud.google.com/logs/query;query=resource.labels.service_name%3D%22${var.web_service}%22%20severity%3E%3DERROR?project=${var.project_id}"

  # One condition on the number of requests of a service, summed over a period.
  request_alerts = {
    web_errors = {
      name      = "Site : des pages en erreur (5xx)"
      filter    = "resource.labels.service_name = \"${var.web_service}\" AND metric.labels.response_code_class = \"5xx\""
      period    = "600s"
      threshold = 5
      advice    = "Plus de 5 pages en erreur en 10 minutes.\n\nLire les erreurs : ${local.web_logs}\n\nSi une version vient d'être mise en ligne, revenir à la précédente."
    }
    function_errors = {
      name      = "Fonction site : des erreurs (5xx)"
      filter    = "resource.labels.service_name = \"site\" AND metric.labels.response_code_class = \"5xx\""
      period    = "600s"
      threshold = 3
      advice    = "Plus de 3 réponses en erreur de la fonction site en 10 minutes : Léo ou les pages peuvent ne plus répondre."
    }
    admin_refusals = {
      name      = "Fonction admin : des accès refusés"
      filter    = "resource.labels.service_name = \"admin\" AND metric.labels.response_code = one_of(\"401\", \"403\")"
      period    = "3600s"
      threshold = 20
      advice    = "Plus de 20 accès refusés en une heure sur la fonction admin : quelqu'un essaie des clés, ou un outil a gardé une ancienne clé."
    }
  }
}

# A check runs in three regions at least: one call every 15 minutes each, about one page every 5 minutes in all.
resource "google_monitoring_uptime_check_config" "home" {
  project          = var.project_id
  display_name     = "Home page"
  period           = "900s"
  timeout          = "30s"
  selected_regions = ["EUROPE", "USA_VIRGINIA", "USA_OREGON"]

  http_check {
    path         = "/"
    port         = 443
    use_ssl      = true
    validate_ssl = true
  }

  monitored_resource {
    type = "uptime_url"
    labels = {
      project_id = var.project_id
      host       = var.host
    }
  }
}

resource "google_monitoring_alert_policy" "down" {
  project      = var.project_id
  display_name = "Site : il ne répond plus"
  combiner     = "OR"
  severity     = "CRITICAL"

  conditions {
    display_name = "The home page fails from two regions"

    condition_threshold {
      filter          = "resource.type = \"uptime_url\" AND metric.type = \"monitoring.googleapis.com/uptime_check/check_passed\" AND metric.labels.check_id = \"${google_monitoring_uptime_check_config.home.uptime_check_id}\""
      comparison      = "COMPARISON_GT"
      threshold_value = 1
      duration        = "0s"

      aggregations {
        alignment_period     = "1200s"
        per_series_aligner   = "ALIGN_NEXT_OLDER"
        cross_series_reducer = "REDUCE_COUNT_FALSE"
        group_by_fields      = ["resource.label.host"]
      }
    }
  }

  notification_channels = [var.notification_channel]

  documentation {
    mime_type = "text/markdown"
    content   = "La page d'accueil ne répond plus depuis deux régions du monde.\n\nInstances et temps de réponse : ${local.dashboard}"
  }
}

resource "google_monitoring_alert_policy" "requests" {
  for_each = local.request_alerts

  project      = var.project_id
  display_name = each.value.name
  combiner     = "OR"
  severity     = "ERROR"

  conditions {
    display_name = "Number of requests over the period"

    condition_threshold {
      filter          = "resource.type = \"cloud_run_revision\" AND metric.type = \"run.googleapis.com/request_count\" AND ${each.value.filter}"
      comparison      = "COMPARISON_GT"
      threshold_value = each.value.threshold
      duration        = "0s"

      aggregations {
        alignment_period     = each.value.period
        per_series_aligner   = "ALIGN_DELTA"
        cross_series_reducer = "REDUCE_SUM"
      }
    }
  }

  notification_channels = [var.notification_channel]

  documentation {
    mime_type = "text/markdown"
    content   = each.value.advice
  }
}

resource "google_monitoring_alert_policy" "instances" {
  project      = var.project_id
  display_name = "Site : presque toutes les instances sont prises"
  combiner     = "OR"
  severity     = "WARNING"

  conditions {
    display_name = "8 instances of 10 for 10 minutes"

    condition_threshold {
      filter          = "resource.type = \"cloud_run_revision\" AND metric.type = \"run.googleapis.com/container/instance_count\" AND resource.labels.service_name = \"${var.web_service}\" AND metric.labels.state = \"active\""
      comparison      = "COMPARISON_GT"
      threshold_value = 7
      duration        = "600s"

      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_MAX"
        cross_series_reducer = "REDUCE_SUM"
      }
    }
  }

  notification_channels = [var.notification_channel]

  documentation {
    mime_type = "text/markdown"
    content   = "Le site approche de son plafond de 10 instances : au-delà, les lecteurs attendent. La cause habituelle est un robot trop pressé.\n\nInstances : ${local.dashboard}"
  }
}

# A log-based alert allows one message per period only: one every 6 hours is enough to look at the memory.
resource "google_monitoring_alert_policy" "memory" {
  project      = var.project_id
  display_name = "Mémoire dépassée"
  combiner     = "OR"
  severity     = "ERROR"

  conditions {
    display_name = "Memory limit exceeded in Cloud Logging"

    condition_matched_log {
      filter = "resource.type=\"cloud_run_revision\" AND logName=\"projects/${var.project_id}/logs/run.googleapis.com%2Fvarlog%2Fsystem\" AND textPayload:\"Memory limit of\""

      label_extractors = {
        service = "EXTRACT(resource.labels.service_name)"
      }
    }
  }

  alert_strategy {
    notification_rate_limit {
      period = "21600s"
    }
    auto_close = "1800s"
  }

  notification_channels = [var.notification_channel]

  documentation {
    mime_type = "text/markdown"
    content   = "Une instance de $${log.extracted_label.service} a dépassé sa mémoire et a redémarré ; les pages en cours ont échoué.\n\nInstances et mémoire : ${local.dashboard}"
  }
}
