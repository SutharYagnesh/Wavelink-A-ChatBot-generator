import asyncio
from queue import Queue
from urllib.parse import urljoin, urlparse

import requests
from bs4 import BeautifulSoup, SoupStrainer
from crawl4ai import AsyncWebCrawler, BrowserConfig, CrawlerRunConfig, CacheMode
from src.logger import log_success, log_info, log_error, log_warning


def parse_sitemap(content):
    from xml.etree import ElementTree
    urls = set()
    root = ElementTree.fromstring(content)
    if root.tag.endswith("urlset"):
        for url_elem in root.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}url"):
            loc = url_elem.find("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")
            if loc is not None and loc.text:
                urls.add(loc.text.strip())
    return urls


def get_disallowed(base_url):
    robots_url = urljoin(base_url, "/robots.txt")
    log_info(f"Fetching robots.txt from: {robots_url}")
    try:
        response = requests.get(robots_url, timeout=10)
        if response.status_code == 200:
            lines = response.text.split("\n")
            disallowed = set()
            for line in lines:
                if line.startswith("Disallow:"):
                    disallowed.add(line.split(":")[1].strip())
            if 'mosdac.gov.in' in base_url:
                disallowed.update({'/node', '/auth'})
            if '/' in disallowed:
                disallowed.remove('/')
            log_info(f"Disallowed paths: {list(disallowed)}")
            return disallowed
        else:
            log_warning(f"robots.txt returned status {response.status_code}, proceeding without restrictions")
            return None
    except Exception as e:
        log_warning(f"Failed to fetch robots.txt: {e}, proceeding without restrictions")
        return None


def check_disallowed(url, disallowed, log_skipped=True):
    if disallowed is None:
        return True
    path = urlparse(url).path
    for disallowed_path in disallowed:
        if path.startswith(disallowed_path):
            if log_skipped:
                log_info(f"Skipping URL (robots.txt disallowed): {url} (matches {disallowed_path})")
            return False
    return True


def check_blacklisted_extensions(url, log_skipped=True):
    extensions = {".pdf", ".jpg", ".jpeg", ".png", ".gif", ".svg", ".mp4", ".mp3", ".zip", ".rar", ".tar", ".gz"}
    for ext in extensions:
        if url.endswith(ext):
            if log_skipped:
                log_info(f"Skipping URL (blacklisted extension): {url} (extension: {ext})")
            return True
    return False


class Scrape:
    def __init__(self, base_url, output_folder=None):
        self.base_url = base_url
        self.unique_lines = set()
        self.urls = Queue()
        self.visited = set()
        self.disallowed = get_disallowed(base_url)
        self.output_folder = output_folder
        self.scraped_count = 0
        self.skipped_count = 0
        
        initial_urls = [base_url, "/sitemap", "/sitemap.html"]
        for url in initial_urls:
            full_url = urljoin(base_url, url)
            self.urls.put(full_url)
            self.visited.add(full_url)

    def fetch_sitemap_urls(self):
        possible_routes = ["/sitemap.xml"]
        
        for route in possible_routes:
            sitemap_url = urljoin(self.base_url, route)
            log_info(f"Fetching sitemap from: {sitemap_url}")
            try:
                response = requests.get(sitemap_url, timeout=10)
                response.raise_for_status()
                sitemap_urls = parse_sitemap(response.content)
                log_success(f"Successfully parsed sitemap - {len(sitemap_urls)} URLs found")
                
                added_count = 0
                for url in sitemap_urls:
                    url = url.split('#')[0]
                    
                    if url in self.visited:
                        continue
                    
                    if not check_disallowed(url, self.disallowed):
                        continue
                    
                    if check_blacklisted_extensions(url):
                        continue
                    
                    self.visited.add(url)
                    self.urls.put(url)
                    added_count += 1
                
            except Exception as e:
                log_warning(f"Failed to fetch sitemap: {e}")

    async def crawl_urls(self):
        browser_config = BrowserConfig(
            headless=True,
            verbose=False,
            extra_args=["--disable-gpu", "--disable-dev-shm-usage", "--no-sandbox"]
        )
        crawl_config = CrawlerRunConfig(cache_mode=CacheMode.BYPASS)
        crawler = AsyncWebCrawler(config=browser_config)
        
        await crawler.start()
        
        try:
            # Process the queue until empty.
            while not self.urls.empty():
                batch_size = min(10, self.urls.qsize())
                batch = []
                
                for _ in range(batch_size):
                    batch.append(self.urls.get())
                
                tasks = [crawler.arun(url=url, config=crawl_config) for url in batch]
                results = await asyncio.gather(*tasks, return_exceptions=True)
                
                # Process results and update counters
                self.process_results(results, batch)
                
                # Calculate and log progress
                remaining = self.urls.qsize()
                total_processed = self.scraped_count
                total_sites = total_processed + remaining
                
                log_info(f"Progress: {total_processed}/{total_sites} sites scraped | {remaining} remaining | {self.skipped_count} skipped")
                
        finally:
            await crawler.close()

    def process_results(self, results, batch_urls):
        for i, result in enumerate(results):
            url = batch_urls[i] if i < len(batch_urls) else "unknown"
            
            if isinstance(result, Exception):
                log_error(f"Error crawling URL: {result}")
                self.skipped_count += 1
                continue
            
            try:
                content = str(result.markdown)
                if content and content.strip():
                    self.save_to_markdown(content.splitlines())
                    self.scraped_count += 1
                    self.extract_urls_from_content(str(result))
                else:
                    self.skipped_count += 1
                    
            except Exception as e:
                log_error(f"Error processing result: {e}")
                self.skipped_count += 1

    def extract_urls_from_content(self, content):
        if "<loc" in content and "<urlset" in content:
            urls = parse_sitemap(content)
            
            for url in urls:
                url = url.split('#')[0]
                
                if url in self.visited:
                    continue
                
                if not check_disallowed(url, self.disallowed, log_skipped=False):
                    continue
                
                if check_blacklisted_extensions(url, log_skipped=False):
                    continue
                
                self.visited.add(url)
                self.urls.put(url)
                
        else:
            soup = BeautifulSoup(content, "html.parser", parse_only=SoupStrainer("a"))
            links = soup.find_all("a", href=True)
            
            for link in links:
                absolute_url = urljoin(self.base_url, link["href"]).split('#')[0]
                
                if not absolute_url.startswith(self.base_url):
                    continue
                
                if absolute_url in self.visited:
                    continue
                
                if not check_disallowed(absolute_url, self.disallowed, log_skipped=False):
                    continue
                
                if check_blacklisted_extensions(absolute_url, log_skipped=False):
                    continue
                
                self.visited.add(absolute_url)
                self.urls.put(absolute_url)

    def save_to_markdown(self, lines):
        new_lines = [line for line in lines if line not in self.unique_lines]
        if new_lines:
            self.unique_lines.update(new_lines)
            
            if self.output_folder:
                output_file = self.output_folder / "scraped_data.md"
            else:
                domain = self.base_url.split("//")[-1].split("/")[0]
                output_file = f"{domain}.md"
            
            try:
                with open(output_file, "a", encoding="utf-8") as f:
                    f.write("\n" + "_" * 10 + "\n")
                    f.write("\n".join(new_lines) + "\n")
            except Exception as e:
                log_error(f"Failed to save content: {e}")

    async def start(self):
        log_info(f"Starting scrape for {self.base_url}")
        self.fetch_sitemap_urls()
        await self.crawl_urls()
        log_success(f"Scraping completed for {self.base_url}")


if __name__ == "__main__":
    scraper = Scrape("https://www.lazarev.agency")
    asyncio.run(scraper.start())
