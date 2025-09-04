from datetime import datetime
from colorama import Fore, Style

def log_success(message, end='\n'):
    timestamp = datetime.now().strftime("[%H:%M:%S]")
    print(f"\r{Style.DIM}{timestamp} » {Style.RESET_ALL}[{Style.BRIGHT}{Fore.GREEN}SUCCESS{Style.RESET_ALL}] {Style.DIM}➔{Style.RESET_ALL}  [{Style.BRIGHT}{Fore.GREEN}{message}{Style.RESET_ALL}] {' '*10}", end=end)

def log_info(message, end='\n'):
    timestamp = datetime.now().strftime("[%H:%M:%S]")
    print(f"\r{Style.DIM}{timestamp} » {Style.RESET_ALL}[{Style.BRIGHT}{Fore.CYAN}PROCESSING{Style.RESET_ALL}] {Style.DIM}➔{Style.RESET_ALL}  [{Style.BRIGHT}{Fore.CYAN}{message}{Style.RESET_ALL}] {' '*10}", end=end)

def log_error(message, end='\n'):
    timestamp = datetime.now().strftime("[%H:%M:%S]")
    print(f"\r{Style.DIM}{timestamp} » {Style.RESET_ALL}[{Style.BRIGHT}{Fore.RED}ERROR{Style.RESET_ALL}] {Style.DIM}➔{Style.RESET_ALL}  [{Style.BRIGHT}{Fore.RED}{message}{Style.RESET_ALL}] {' '*10}", end=end)

def log_warning(message, end='\n'):
    timestamp = datetime.now().strftime("[%H:%M:%S]")
    print(f"\r{Style.DIM}{timestamp} » {Style.RESET_ALL}[{Style.BRIGHT}{Fore.YELLOW}WARNING{Style.RESET_ALL}] {Style.DIM}➔{Style.RESET_ALL}  [{Style.BRIGHT}{Fore.YELLOW}{message}{Style.RESET_ALL}] {' '*10}", end=end)

def log_debug(message, end='\n'):
    timestamp = datetime.now().strftime("[%H:%M:%S]")
    print(f"\r{Style.DIM}{timestamp} » {Style.RESET_ALL}[{Style.BRIGHT}{Fore.BLUE}DEBUG{Style.RESET_ALL}] {Style.DIM}➔{Style.RESET_ALL}  [{Style.BRIGHT}{Fore.BLUE}{message}{Style.RESET_ALL}] {' '*10}", end=end)
def log_trace(message, end='\n'):
    timestamp = datetime.now().strftime("[%H:%M:%S]")
    print(f"\r{Style.DIM}{timestamp} » {Style.RESET_ALL}[{Style.BRIGHT}{Fore.MAGENTA}TRACE{Style.RESET_ALL}] {Style.DIM}➔{Style.RESET_ALL}  [{Style.BRIGHT}{Fore.MAGENTA}{message}{Style.RESET_ALL}] {' '*10}", end=end)

def log_unknown(message, end='\n'):
    timestamp = datetime.now().strftime("[%H:%M:%S]")
    print(f"\r{Style.DIM}{timestamp} » {Style.RESET_ALL}[{Style.BRIGHT}{Fore.WHITE}UNKNOWN{Style.RESET_ALL}] {Style.DIM}➔{Style.RESET_ALL}  [{Style.BRIGHT}{Fore.WHITE}{message}{Style.RESET_ALL}] {' '*10}", end=end)
