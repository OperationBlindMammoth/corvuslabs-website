"""Build a subpath-safe GitHub Pages preview copy of corvuslabs.org.

Outputs to: C:\\Users\\Curti\\Antigravity GitHub Projects\\corvuslabs-preview
Hosted at:  https://operationblindmammoth.github.io/corvuslabs-preview/

Does NOT modify any file inside corvuslabs.org.
"""
import os
import re
import shutil

SRC = r"C:\Users\Curti\Antigravity GitHub Projects\corvuslabs.org"
DST = r"C:\Users\Curti\Antigravity GitHub Projects\corvuslabs-preview"
PREFIX = "/corvuslabs-preview"

SKIP_TOP_DIRS = {".git", "scripts"}
SKIP_TOP_FILES = {
    "CNAME",
    "google_ads_apply.js",
    "google_ads_export.js",
    "google_ads_locations.txt",
    "keywords.txt",
    "negatives.txt",
    "robots.txt",
    "sitemap.xml",
}

ROUTES = (
    "lidar|thermal|solar|photogrammetry|inspection|multispectral|"
    "homebuilders|vineyards|timber|christmas-trees|nurseries|video|privacy"
)

BANNER_HTML = (
    '\n<div class="corvus-preview-banner" role="region" aria-label="Preview notice">'
    '<span>PREVIEW COPY &mdash; Pending approval &bull; '
    '<a href="https://corvuslabs.org/">Live site: corvuslabs.org</a></span>'
    '<button type="button" aria-label="Dismiss preview notice" '
    'onclick="this.parentNode.remove()">&times;</button>'
    '</div>\n'
)


def rewrite_html(text: str) -> str:
    # 1. Inject noindex, nofollow (replace existing robots meta if present)
    if re.search(r'<meta\s+name="robots"[^>]*>', text, re.I):
        text = re.sub(
            r'<meta\s+name="robots"[^>]*>',
            '<meta name="robots" content="noindex, nofollow">',
            text,
            flags=re.I,
        )
    else:
        text = text.replace(
            '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
            '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n'
            '    <meta name="robots" content="noindex, nofollow">',
            1,
        )

    # 2. Rewrite root-relative HTML attributes (href, src, data-lightbox-src)
    # Match exact "/" or "/#anchor"
    text = re.sub(r'(\b(?:href|src|data-lightbox-src)=")/(#[^"]*)?"', lambda m: f'{m.group(1)}{PREFIX}/{m.group(2) or ""}"', text)
    # Match "/assets/...", "/favicon.png", "/favicon.ico"
    text = re.sub(r'(\b(?:href|src|data-lightbox-src)=")/(assets/|favicon\.)', lambda m: f'{m.group(1)}{PREFIX}/{m.group(2)}', text)
    # Match known route paths "/lidar", "/lidar#pricing", "/lidar/", etc.
    text = re.sub(
        rf'(\b(?:href)=")/({ROUTES})(?=[/#"?]|$)',
        lambda m: f'{m.group(1)}{PREFIX}/{m.group(2)}',
        text,
    )

    # 3. Inject preview banner right after </header> so it sits cleanly in document flow below the navbar
    if "corvus-preview-banner" not in text:
        if "</header>" in text:
            text = text.replace("</header>", "</header>" + BANNER_HTML, 1)
        elif "</body>" in text:
            text = text.replace("</body>", BANNER_HTML + "</body>", 1)
    return text


def rewrite_css(text: str) -> str:
    return re.sub(r"url\((['\"]?)/(assets/)", lambda m: f"url({m.group(1)}{PREFIX}/{m.group(2)}", text)


def rewrite_js(text: str) -> str:
    text = text.replace('href="/"', f'href="{PREFIX}/"')
    text = text.replace('pathname === "/"', f'pathname === "{PREFIX}/"')
    text = text.replace('pathname === "/index.html"', f'pathname === "{PREFIX}/index.html"')
    return text


def clean_destination() -> None:
    os.makedirs(DST, exist_ok=True)
    for entry in os.listdir(DST):
        if entry == ".git":
            continue
        full = os.path.join(DST, entry)
        if os.path.isdir(full):
            shutil.rmtree(full)
        else:
            os.remove(full)


def build() -> None:
    clean_destination()
    copied = 0
    for dirpath, dirnames, filenames in os.walk(SRC):
        rel_dir = os.path.relpath(dirpath, SRC)
        if rel_dir == ".":
            dirnames[:] = [d for d in dirnames if d not in SKIP_TOP_DIRS]
        for fname in filenames:
            if rel_dir == "." and (fname in SKIP_TOP_FILES or fname.lower().endswith(".md")):
                continue
            src_path = os.path.join(dirpath, fname)
            rel_path = os.path.relpath(src_path, SRC)
            dst_path = os.path.join(DST, rel_path)
            os.makedirs(os.path.dirname(dst_path), exist_ok=True)
            ext = os.path.splitext(fname)[1].lower()
            if ext == ".html":
                with open(src_path, "r", encoding="utf-8") as f:
                    content = f.read()
                content = rewrite_html(content)
                with open(dst_path, "w", encoding="utf-8", newline="") as f:
                    f.write(content)
            elif ext == ".css":
                with open(src_path, "r", encoding="utf-8") as f:
                    content = f.read()
                content = rewrite_css(content)
                with open(dst_path, "w", encoding="utf-8", newline="") as f:
                    f.write(content)
            elif ext == ".js":
                with open(src_path, "r", encoding="utf-8") as f:
                    content = f.read()
                content = rewrite_js(content)
                with open(dst_path, "w", encoding="utf-8", newline="") as f:
                    f.write(content)
            else:
                shutil.copy2(src_path, dst_path)
            copied += 1

    # Disallow crawling on preview host
    with open(os.path.join(DST, "robots.txt"), "w", encoding="utf-8") as f:
        f.write("User-agent: *\nDisallow: /\n")
    # Ensure GitHub Pages serves without Jekyll processing
    with open(os.path.join(DST, ".nojekyll"), "w", encoding="utf-8") as f:
        f.write("")

    print(f"Built preview site at {DST} ({copied} files copied, prefix={PREFIX}).")


if __name__ == "__main__":
    build()
