"""Check the static output of npm run build without starting a server."""

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

DIST = Path("dist")
SITE = "https://www.eorlov.com"
DEMO = "/posts/choosing-a-classification-threshold/"
FEEDS = ("index.xml", "posts/index.xml")
REQUIRED_PAGES = ("index.html", "contact/index.html", "posts/index.html", f"{DEMO.strip('/')}/index.html")


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.anchors = set()
        self.references = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.anchors.add(attrs["id"])
        if tag == "a" and attrs.get("name"):
            self.anchors.add(attrs["name"])
        for attribute in ("href", "src"):
            if attrs.get(attribute):
                self.references.append((self.getpos()[0], attrs[attribute]))


def main():
    errors = []
    for filename in REQUIRED_PAGES:
        if not (DIST / filename).is_file():
            errors.append(f"Missing page: /{filename.removesuffix('index.html')}")

    for filename in FEEDS:
        try:
            root = ElementTree.parse(DIST / filename).getroot()
        except (OSError, ElementTree.ParseError) as error:
            errors.append(f"/{filename}: {error}")
            continue

        channel = root.find("channel")
        if root.tag != "rss" or channel is None:
            errors.append(f"/{filename}: expected an RSS channel")
        elif not any(item.text == f"{SITE}{DEMO}" for item in channel.findall("item/link")):
            errors.append(f"/{filename}: missing the demo post")

    pages = {path.relative_to(DIST): Page(path) for path in sorted(DIST.rglob("*.html"))}
    for filename, page in pages.items():
        base = f"{SITE}/{filename.as_posix().removesuffix('index.html')}"
        for line, reference in page.references:
            url = urlsplit(urljoin(base, reference))
            if url.scheme not in ("http", "https") or url.hostname != "www.eorlov.com":
                continue

            target = Path(unquote(url.path).lstrip("/"))
            if url.path.endswith("/") or not (DIST / target).is_file():
                target /= "index.html"

            if not (DIST / target).is_file():
                errors.append(f"{filename}:{line}: broken link {reference!r}")
            elif target in pages and url.fragment and unquote(url.fragment) not in pages[target].anchors:
                errors.append(f"{filename}:{line}: missing anchor in {reference!r}")

    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Smoke test passed for {len(pages)} HTML pages and {len(FEEDS)} RSS feeds.")


if __name__ == "__main__":
    main()
