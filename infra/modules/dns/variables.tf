variable "dns_project_id" {
  description = "Project ID hosting the Cloud DNS managed zone"
  type        = string
}

variable "managed_zone_name" {
  description = "Managed DNS zone name"
  type        = string
}

variable "domain_name" {
  description = "Fully qualified domain name (e.g. dev.ma-voiture-amenagee.fr)"
  type        = string
}

variable "ip_address" {
  description = "Target A record IP address"
  type        = string
}

variable "txt_records" {
  description = "TXT records of the domain (fah-claim=..., and the verifications of other services)"
  type        = list(string)
}

