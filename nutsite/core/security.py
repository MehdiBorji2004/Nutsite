from html.parser import HTMLParser
from urllib.parse import urlsplit

import bleach


ALLOWED_MAP_HOSTS = {"www.google.com", "maps.google.com"}


class _IframeSourceParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.sources = []

    def handle_starttag(self, tag, attrs):
        if tag.lower() == "iframe":
            attributes = dict(attrs)
            self.sources.append(attributes.get("src", ""))


def sanitize_map_embed(value):
    """Allow only HTTPS Google Maps embed iframes and safe iframe attributes."""
    if not value:
        return ""

    cleaned = bleach.clean(
        str(value),
        tags={"iframe"},
        attributes={
            "iframe": {
                "src",
                "width",
                "height",
                "title",
                "loading",
                "allowfullscreen",
                "referrerpolicy",
            }
        },
        protocols={"https"},
        strip=True,
    )

    parser = _IframeSourceParser()
    parser.feed(cleaned)

    if not parser.sources:
        return ""

    for source in parser.sources:
        parsed = urlsplit(source)
        valid_google_embed = (
            parsed.scheme == "https"
            and parsed.hostname in ALLOWED_MAP_HOSTS
            and (
                parsed.hostname == "maps.google.com"
                or parsed.path.startswith("/maps/embed")
            )
        )
        if not valid_google_embed:
            return ""

    return cleaned
