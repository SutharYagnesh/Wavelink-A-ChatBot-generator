import re
from urllib.parse import urlparse

def safe_name(name: str) -> str:
    return re.sub(r"[^\w\-]", "_", name.strip().lower())

def format_url(url: str) -> tuple[str, str]:
    url = url.strip()
    if not url.startswith(('http://', 'https://')):
        formatted_url = f"https://{url}"
    else:
        formatted_url = url
    parsed = urlparse(formatted_url)
    folder_name = parsed.netloc.lower()
    if folder_name.startswith('www.'):
        folder_name = folder_name[4:]
    return formatted_url, safe_name(folder_name)
