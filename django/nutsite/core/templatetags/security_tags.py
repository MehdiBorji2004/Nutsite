from django import template
from django.utils.safestring import mark_safe

from core.security import sanitize_map_embed

register = template.Library()


@register.filter
def safe_map_embed(value):
    return mark_safe(sanitize_map_embed(value))
