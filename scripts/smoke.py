"""Check the static output of npm run build without starting a server."""

from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

DIST = Path("dist")
SITE = "https://www.eorlov.com"
FEEDS = ("index.xml", "posts/index.xml")
REQUIRED_FILES = (
    "index.html", "contact/index.html", "posts/index.html", "llms.txt",
    "about/index.md", "contact/index.md", "resume/index.md",
)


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
    for filename in REQUIRED_FILES:
        if not (DIST / filename).is_file():
            errors.append(f"Missing file: /{filename}")

    published_posts = {
        f"{SITE}/{path.parent.relative_to(DIST).as_posix()}/"
        for path in (DIST / "posts").rglob("*/index.html")
    }

    guide = DIST / "llms.txt"
    if guide.is_file():
        text = guide.read_text(encoding="utf-8")
        if not text.startswith("# "):
            errors.append("/llms.txt: expected a site heading")
        links = set(re.findall(r"^- \[.+\]\((https://[^\n]+)\)$", text, flags=re.MULTILINE))
        expected_links = published_posts | {
            f"{SITE}/about/index.md", f"{SITE}/contact/index.md",
            f"{SITE}/resume/index.md", f"{SITE}/posts/",
        }
        if not expected_links <= links:
            errors.append("/llms.txt: missing links to public content")
        for link in links:
            path = unquote(urlsplit(link).path).lstrip("/")
            target = DIST / (f"{path}index.html" if path.endswith("/") else path)
            if not target.is_file():
                errors.append(f"/llms.txt: broken link {link!r}")

    for filename in FEEDS:
        try:
            root = ElementTree.parse(DIST / filename).getroot()
        except (OSError, ElementTree.ParseError) as error:
            errors.append(f"/{filename}: {error}")
            continue

        channel = root.find("channel")
        if root.tag != "rss" or channel is None:
            errors.append(f"/{filename}: expected an RSS channel")
        elif {item.text for item in channel.findall("item/link")} != published_posts:
            errors.append(f"/{filename}: RSS items do not match the published posts")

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
