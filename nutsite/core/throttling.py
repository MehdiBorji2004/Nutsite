class AdminUploadThrottleMixin:
    """Apply a stricter DRF throttle when an admin request carries uploaded files."""

    def get_throttles(self):
        if self.request.method in {"POST", "PUT", "PATCH"} and bool(self.request.FILES):
            self.throttle_scope = "admin_upload"
        return super().get_throttles()
