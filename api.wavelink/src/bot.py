import asyncio
from pathlib import Path
from src.logger import log_info, log_success, log_error
from src.scrape import Scrape
from src.common import build_vector_store
from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_groq import ChatGroq
from langchain.prompts import PromptTemplate
from langchain.chains import ConversationalRetrievalChain
from src.db import updateBot
import json
from src.utility import format_url

def create_bot_background(userId: str, url: str, folder: Path, botId: str):
    try:
        log_info(f"Starting background processing for bot: {url}")
        formatted_url, _ = format_url(url)
        md_path = folder / "scraped_data.md"
        
        if md_path.exists():
            log_info(f"Found existing scraped data for {url}")
            md_text = md_path.read_text(encoding="utf-8")
        else:
            log_info(f"Starting scraping process for: {formatted_url}")
            scraper = Scrape(formatted_url, folder)
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            try:
                loop.run_until_complete(scraper.start())
            finally:
                loop.close()
            
            if md_path.exists():
                md_text = md_path.read_text(encoding="utf-8")
                log_success(f"Scraping completed for {url}")
            else:
                log_error(f"No content scraped for {url}")
                return
        
        log_info(f"Building vector store for {url}")
        chroma_dir = folder / "chroma"
        build_vector_store(md_text, chroma_dir)
        log_success(f"Vector store created for {url}")

        meta = {"name": url, "url": url, "botId": botId}
        (folder / "meta.json").write_text(json.dumps(meta, indent=2))

        res = updateBot(userId, botId, "GENERATED")
        if not res['success']:
            log_error(f"Failed to update bot: {url}")
            return
        log_success(f"Bot '{url}' processing completed successfully")
        
    except Exception as e:
        log_error(f"Failed to process bot {url}: {str(e)}")
        res = updateBot(userId, botId, "FAILED")
        if not res['success']:
            log_error(f"Failed to update bot: {url}")
            return

def load_bot_for_chat(EMBEDDINGS, folder: Path):
    try:
        vectordb = Chroma(
            persist_directory=str(folder / "chroma"),
            embedding_function=EMBEDDINGS,
        )
        retriever = vectordb.as_retriever()
        llm = ChatGroq(model_name="llama3-70b-8192")

        prompt_template = PromptTemplate.from_template("""
You are a helpful and friendly assistant trained on the content of a specific website.

Answer the user's question clearly and naturally, like you're chatting with them.
Only mention links or URLs if they are directly relevant and present in the context.
Avoid saying things like "According to the provided context" or "Based on the document."

If the answer isn't available in the context, just say "I'm not sure based on what I was trained on."

Context:
{context}

Question:
{question}

Answer:
""")

        qa_chain = ConversationalRetrievalChain.from_llm(
            llm=llm,
            retriever=retriever,
            chain_type="stuff",
            combine_docs_chain_kwargs={"prompt": prompt_template},
            return_source_documents=False,
        )
        return qa_chain
    except Exception as e:
        log_error(f"Failed to load bot from {folder}: {str(e)}")
        raise
