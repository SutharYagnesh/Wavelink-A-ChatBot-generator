import os, warnings
os.environ["LANGCHAIN_API_KEY"] = ""
os.environ["LANGCHAIN_TRACING_V2"] = "false"
warnings.filterwarnings("ignore", category=DeprecationWarning)

from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain.text_splitter import RecursiveCharacterTextSplitter
from pathlib import Path

try:
    import langchain_core.telemetry
    langchain_core.telemetry.capture = lambda *args, **kwargs: None
except ImportError:
    pass

EMBEDDINGS = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)

def build_vector_store(md_text: str, chroma_dir: Path) -> None:
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        length_function=len,
    )
    chunks = text_splitter.split_text(md_text)
    vectordb = Chroma.from_texts(
        texts=chunks,
        embedding=EMBEDDINGS,
        persist_directory=str(chroma_dir),
    ) 