from flask import Flask, request, jsonify
from pathlib import Path
import json
import os
import threading
from src.logger import log_success, log_info, log_error, log_warning, log_debug
from langchain_huggingface import HuggingFaceEmbeddings
from dotenv import load_dotenv
from src.db import getChatHistory
from src.utility import format_url
from src.bot import create_bot_background, load_bot_for_chat

def create_app():
    load_dotenv()
    APP_SECRET = os.getenv('APP_SECRET')
    
    app = Flask(__name__)

    app.config.from_mapping(
        SECRET_KEY=APP_SECRET
    )

    log_info("Loading embeddings...")
    EMBEDDINGS = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
    log_success("Embeddings loaded successfully")
    BOT_ROOT = Path("bots")
    BOT_ROOT.mkdir(exist_ok=True)
    log_info(f"Bot storage directory: {BOT_ROOT.absolute()}")

    @app.route('/')
    def index():
        return jsonify({"message": "Chatbot Generator API", "status": "on"})

    @app.route('/create', methods=['POST'])
    def create_bot():
        try:
            data = request.json
            if not data:
                log_warning("Received request with no JSON data")
                return jsonify({"error": "No JSON data provided"}), 400
            
            url = data.get('url', '').strip()
            userId = data.get('userId', '').strip()
            botId = data.get('botId', '').strip()
            
            if not userId:
                log_warning("Bot creation failed: Missing user ID")
                return jsonify({"error": "User ID is required"}), 400
            if not botId:
                log_warning("Bot creation failed: Missing bot ID")
                return jsonify({"error": "Bot ID is required"}), 400
            if not url:
                log_warning("Bot creation failed: Missing URL")
                return jsonify({"error": "URL is required"}), 400
            
            formatted_url, folder_name = format_url(url)
            folder = BOT_ROOT / folder_name
            folder.mkdir(parents=True, exist_ok=True)
            
            log_info(f"Initiating bot creation: {formatted_url}")
            
            response_data = {
                "botId": botId,
                "message": f"Bot creation initiated for '{url}'",
                "url": formatted_url,
                "folder": folder_name,
                "status": "PENDING"
            }
            
            thread = threading.Thread(
                target=create_bot_background,
                args=(userId, url, folder, botId),
                daemon=True
            )
            thread.start()
            
            log_success(f"Bot creation request accepted for '{url}'")
            return jsonify(response_data), 200
            
        except Exception as e:
            log_error(f"Internal server error in /create endpoint: {str(e)}")
            return jsonify({"error": f"Internal server error: {str(e)}"}), 500

    @app.route('/bots', methods=['GET'])
    def list_bots():
        try:
            log_debug("Processing request to list all bots")
            bots = []
            if BOT_ROOT.exists():
                for bot_folder in BOT_ROOT.iterdir():
                    if bot_folder.is_dir():
                        meta_file = bot_folder / "meta.json"
                        if meta_file.exists():
                            try:
                                meta = json.loads(meta_file.read_text())
                                meta['folder'] = bot_folder.name
                                meta['has_scraped_data'] = (bot_folder / "scraped_data.md").exists()
                                meta['has_vector_store'] = (bot_folder / "chroma").exists()
                                bots.append(meta)
                            except json.JSONDecodeError:
                                log_warning(f"Invalid meta.json found in {bot_folder.name}")
                                continue
            
            log_success(f"Retrieved {len(bots)} bots successfully")
            return jsonify({"bots": bots, "count": len(bots)}), 200
            
        except Exception as e:
            log_error(f"Internal server error in /bots endpoint: {str(e)}")
            return jsonify({"error": f"Internal server error: {str(e)}"}), 500

    @app.route('/chat', methods=['POST'])
    def chat():
        try:
            data = request.json
            if not data:
                log_warning("Received chat request with no JSON data")
                return jsonify({"error": "No JSON data provided"}), 400
            
            question = data.get('question', '').strip()
            chatId = data.get('chatId', '').strip()
            if chatId:
                userId = data.get('userId', '').strip()
                if not userId:
                    log_warning("Chat request failed: Missing user ID")
                    return jsonify({"error": "User ID is required"}), 400
                url, chat_history = getChatHistory(userId, chatId)
            else:
                chat_history = data.get('chat_history', [])
                url = data.get('url', '').strip()
            
            if not isinstance(chat_history, list):
                log_warning("Chat history is not a list")
                return jsonify({"error": "Chat history is not a list"}), 400
            if not url:
                log_warning("Chat request failed: Missing URL")
                return jsonify({"error": "URL is required"}), 400
            if not question:
                log_warning("Chat request failed: Missing question")
                return jsonify({"error": "Question is required"}), 400
            
            formatted_url, folder_name = format_url(url)
            folder = BOT_ROOT / folder_name
            
            log_info(f"Processing chat request for bot: {folder_name}")
            
            if not folder.exists():
                log_warning(f"Bot folder not found: {folder_name}")
                return jsonify({
                    "error": f"Bot not found for URL: {url}",
                    "details": "Please create the bot first using the /create endpoint"
                }), 404
            
            chroma_dir = folder / "chroma"
            if not chroma_dir.exists():
                log_warning(f"Vector store not found for bot: {folder_name}")
                return jsonify({
                    "error": f"Vector store not found for bot: {folder_name}",
                    "details": "Bot may still be processing. Please wait for bot creation to complete."
                }), 404
            
            meta_file = folder / "meta.json"
            if not meta_file.exists():
                log_warning(f"Bot metadata not found: {folder_name}")
                return jsonify({
                    "error": f"Bot metadata not found: {folder_name}",
                    "details": "Bot may be corrupted. Please recreate the bot."
                }), 404
            
            try:
                meta = json.loads(meta_file.read_text())
                url = meta.get('url', '')
            except json.JSONDecodeError:
                log_warning(f"Invalid metadata for bot: {folder_name}")
                return jsonify({
                    "error": f"Invalid bot metadata: {folder_name}",
                    "details": "Bot may be corrupted. Please recreate the bot."
                }), 500
            
            log_info(f"Loading conversational chain for bot: {url}")
            try:
                qa_chain = load_bot_for_chat(EMBEDDINGS, folder)
            except Exception as e:
                log_error(f"Failed to load bot {url}: {str(e)}")
                return jsonify({
                    "error": f"Failed to load bot: {url}",
                    "details": str(e)
                }), 500
            
            formatted_chat_history = []
            for interaction in chat_history:
                formatted_chat_history.append((interaction[0], interaction[1]))

            log_debug(f"Processing question for {url}: {question[:50]}...")
            try:
                result = qa_chain.invoke({
                    "question": question,
                    "chat_history": formatted_chat_history
                })
                
                answer = result.get('answer', '') if isinstance(result, dict) else str(result)
                # if chatId:
                #     addChatHistory(chatId, question, answer)

                log_success(f"Chat response generated for {url}")
                if chatId:
                    return jsonify({
                        "answer": answer,
                        "url": formatted_url,
                        "question": question,
                        "chatId": chatId
                    }), 200
                else:
                    return jsonify({
                        "answer": answer,
                        "url": formatted_url,
                        "question": question
                    }), 200
                
            except Exception as e:
                log_error(f"Failed to process chat request for {url}: {str(e)}")
                return jsonify({
                    "error": f"Failed to process chat request",
                    "details": str(e)
                }), 500
            
        except Exception as e:
            log_error(f"Internal server error in /chat endpoint: {str(e)}")
            return jsonify({"error": f"Internal server error: {str(e)}"}), 500

    return app

if __name__ == '__main__':
    create_app().run(threaded=True, debug=True)
