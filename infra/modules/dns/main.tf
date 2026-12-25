terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 7.0"
    }
  }
}

resource "google_dns_record_set" "app_hosting_a" {
  project      = var.dns_project_id
  managed_zone = var.managed_zone_name
  name         = "${var.domain_name}."
  type         = "A"
  ttl          = 300
  rrdatas      = [var.ip_address]
}

resource "google_dns_record_set" "app_hosting_txt" {
  project      = var.dns_project_id
  managed_zone = var.managed_zone_name
  name         = "${var.domain_name}."
  type         = "TXT"
  ttl          = 300
  rrdatas      = [for record in var.txt_records : "\"${record}\""]
}

