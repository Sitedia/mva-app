variable "project_id" {
  description = "The GCP project ID"
  type        = string
}

variable "bucket_name" {
  description = "Name of the media bucket"
  type        = string
}

variable "location" {
  description = "Region of the media bucket"
  type        = string
}

variable "reader_email" {
  description = "Service account that reads the images: the one of the web"
  type        = string
}

variable "writer_email" {
  description = "Service account that writes the images: the one of the functions"
  type        = string
}
