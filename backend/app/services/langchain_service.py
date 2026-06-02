import os
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma

# Setup Paths
BASE_DIR = os.path.abspath(os.path.dirname(__file__))
VECTOR_STORE_DIR = os.path.join(BASE_DIR, "vector_store")

# Initialize HuggingFace embeddings
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

def process_and_store_pdf(file_path: str):
    """
    Extracts text from a PDF, chunks it, and stores embeddings in ChromaDB.
    """
    # 1. Extract text from PDF
    loader = PyPDFLoader(file_path)
    documents = loader.load()

    filename = os.path.basename(file_path)
    for doc in documents:
        doc.metadata["filename"] = filename

    # 2. Chunk the text
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        length_function=len,
    )
    chunks = text_splitter.split_documents(documents)

    # 3. Store in Vector Database (Chroma)
    vectorstore = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=VECTOR_STORE_DIR,
    )

    return {
        "num_pages": len(documents),
        "num_chunks": len(chunks),
    }

def get_retriever(document_filter: str = "All Documents"):
    """Returns the ChromaDB retriever with optional document filtering."""
    vectorstore = Chroma(
        persist_directory=VECTOR_STORE_DIR,
        embedding_function=embeddings,
    )

    search_kwargs = {"k": 4}
    if document_filter and document_filter != "All Documents":
        search_kwargs["filter"] = {"filename": document_filter}

    return vectorstore.as_retriever(search_kwargs=search_kwargs)
