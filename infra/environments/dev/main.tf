# One environment of MVA App. This file is the same in every environment: only terraform.tfvars and the state
# bucket of backend.tf differ (ENV-01).

locals {
  local_domains = var.local_development ? ["localhost"] : []
  # Secrets of the functions (SEC-10) and of apps/web (SEC-43).
  secret_ids = ["ADMIN_KEY_DIGEST", "READING_KEY_DIGEST", "VISITOR_DIGEST_SECRET", "ADMINISTRATOR_EMAILS", "ALLOWED_ADDRESSES"]
}

module "services" {
  source = "../../modules/services"

  project_id = var.project_id
}

module "firebase" {
  source = "../../modules/firebase"

  project_id       = var.project_id
  app_display_name = var.app_display_name
  allowed_referrers = concat(
    var.local_development ? ["http://localhost:3000/*"] : [],
    [
      "https://${var.domain_name}/*",
      "https://${var.project_id}.firebaseapp.com/*",
      "https://${var.project_id}.web.app/*",
    ],
  )

  depends_on = [module.services]
}

module "iam" {
  source = "../../modules/iam"

  project_id = var.project_id

  depends_on = [module.services]
}

module "watch" {
  source = "../../modules/watch"

  project_id = var.project_id

  depends_on = [module.services]
}

module "firestore" {
  source = "../../modules/firestore"

  project_id        = var.project_id
  location_id       = var.region
  delete_protection = var.firestore_delete_protection

  depends_on = [module.services]
}

module "storage" {
  source = "../../modules/storage"

  project_id   = var.project_id
  bucket_name  = "${var.project_id}-media"
  location     = var.region
  reader_email = module.iam.apphosting_email
  writer_email = module.iam.functions_email

  depends_on = [module.services, module.firebase]
}

module "auth" {
  source = "../../modules/auth"

  project_id = var.project_id
  authorized_domains = concat(local.local_domains, [
    var.domain_name,
    "${var.project_id}.firebaseapp.com",
    "${var.project_id}.web.app",
  ])
  google_client_id = var.google_client_id

  depends_on = [module.services, module.firebase]
}

module "secrets" {
  source = "../../modules/secrets"

  project_id     = var.project_id
  secret_ids     = local.secret_ids
  accessor_email = module.iam.functions_email

  project_number     = var.project_number
  web_secret_ids     = ["ADMINISTRATOR_EMAILS", "ALLOWED_ADDRESSES"]
  web_accessor_email = module.iam.apphosting_email

  depends_on = [module.services]
}

# DEC-393: the deployment from GitHub Actions, of main on DEV and of the tags of a version on PROD.
module "ci" {
  source = "../../modules/ci"

  project_id        = var.project_id
  github_repository = "Sitedia/mva-app"
  github_refs       = var.github_refs
  acts_as_emails = {
    functions = module.iam.functions_email
    web       = module.iam.apphosting_email
    watch     = module.watch.email
    builds    = "${var.project_number}-compute@developer.gserviceaccount.com"
    # firebase deploy refuses to deploy functions without it, although none runs as this account.
    default = "${var.project_id}@appspot.gserviceaccount.com"
  }

  depends_on = [module.services]
}

module "app_hosting" {
  source = "../../modules/app_hosting"

  project_id            = var.project_id
  location              = var.app_hosting_region
  backend_id            = var.app_hosting_backend_id
  environment           = var.app_hosting_environment
  web_app_id            = module.firebase.web_app_id
  service_account_email = module.iam.apphosting_email
  domain_name           = var.domain_name

  depends_on = [module.services]
}

module "dns" {
  source = "../../modules/dns"

  dns_project_id    = var.dns_project_id
  managed_zone_name = var.dns_managed_zone
  domain_name       = var.domain_name
  ip_address        = var.dns_ip_address
  txt_records       = var.dns_txt_records

  depends_on = [module.app_hosting]
}

module "billing_budget" {
  source = "../../modules/billing_budget"

  billing_account_id = var.billing_account_id
  project_id         = var.project_id
  project_number     = var.project_number
  budget_amount      = var.budget_amount

  depends_on = [module.services]
}

module "contact_alert" {
  source = "../../modules/contact_alert"

  project_id    = var.project_id
  contact_email = var.contact_email

  depends_on = [module.services]
}

# DEC-406: only in production, since DEV answers to a few addresses and is not read by anyone else (SEC-43).
module "site_alerts" {
  source = "../../modules/site_alerts"
  count  = var.app_hosting_environment == "prod" ? 1 : 0

  project_id           = var.project_id
  host                 = var.domain_name
  web_service          = var.app_hosting_backend_id
  notification_channel = module.contact_alert.notification_channel_name

  depends_on = [module.services]
}
