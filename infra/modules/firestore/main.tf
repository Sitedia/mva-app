# The Firestore database, its vector index, and its TTL policies (DATA-10 to DATA-12).
# The indexes of the queries are added with the code that runs the queries.

resource "google_firestore_database" "default" {
  project                     = var.project_id
  name                        = "(default)"
  location_id                 = var.location_id
  type                        = "FIRESTORE_NATIVE"
  concurrency_mode            = "OPTIMISTIC"
  app_engine_integration_mode = "DISABLED"
  delete_protection_state     = var.delete_protection ? "DELETE_PROTECTION_ENABLED" : "DELETE_PROTECTION_DISABLED"
}

# DATA-11: the nearest nodes of a question (RET-02).
resource "google_firestore_index" "nodes_embedding" {
  project    = var.project_id
  database   = google_firestore_database.default.name
  collection = "nodes"

  fields {
    field_path = "__name__"
    order      = "ASCENDING"
  }

  fields {
    field_path = "embedding"
    vector_config {
      dimension = 768
      flat {}
    }
  }
}

# EVT-11: the pages of list-events, filtered by type, by actor, or by both, in the order of the positions.
locals {
  event_filters = {
    type       = ["type"]
    actor      = ["actor"]
    type_actor = ["type", "actor"]
  }
}

resource "google_firestore_index" "events" {
  for_each = local.event_filters

  project    = var.project_id
  database   = google_firestore_database.default.name
  collection = "events"

  dynamic "fields" {
    for_each = each.value
    content {
      field_path = fields.value
      order      = "ASCENDING"
    }
  }

  fields {
    field_path = "position"
    order      = "ASCENDING"
  }
}

# DATA-12: Firestore deletes a document once its expireAt has passed. The field is never queried, so it has no index.
resource "google_firestore_field" "expire_at" {
  for_each = toset(["answers", "contact_messages", "events", "quotas", "watch_anomalies", "watch_days", "watch_hours"])

  project    = var.project_id
  database   = google_firestore_database.default.name
  collection = each.key
  field      = "expireAt"

  index_config {}
  ttl_config {}
}
