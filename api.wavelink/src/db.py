import requests
from typing import Tuple, List
from dotenv import load_dotenv
from os import getenv
from src.logger import *

load_dotenv()

API_URL = getenv('API_URL')

def updateBot(userId: str, botId: str, status: str) -> bool:
    try:
        body = {
            "userId": userId,
            "botId": botId,
            "status": status
        }
        response = requests.post(f"{API_URL}/update-bot", json=body)
        return response.json()
    except Exception as e:
        log_error(f"Failed to update bot: {str(e)}")

def getChatHistory(userId: str, chatId: str) -> Tuple[str, List[List[str]]]:
    try:
        body = {"userId": userId, "chatId": chatId}
        response = requests.post(f"{API_URL}/chat-history/get", json=body)
        print(response.text)
        return response.json()['botUrl'], response.json()['interactions']
    except Exception as e:
        log_error(f"Failed to get chat history: {str(e)}")
        return None, []

# def addChatHistory(chatId: str, query: str, response: str) -> bool:
#     pass