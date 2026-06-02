import os
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.embeddings import FakeEmbeddings
from langchain_community.vectorstores import Chroma

# Initialize embeddings
embeddings = FakeEmbeddings(size=384)

def process_and_store_pdf(file_path: str):
    """
    Extracts text from PDF, chunks it, and stores embeddings temporarily.
    """

    # Load PDF
    loader = PyPDFLoader(file_path)
    documents = loader.load()

    # Remove empty pages
    documents = [doc for doc in documents if doc.page_content.strip()]

    # Check if PDF contains readable text
    if not documents:
        raise ValueError("No readable text found in PDF.")

    filename = os.path.basename(file_path)

    for doc in documents:
        doc.metadata["filename"] = filename

    # Split into chunks
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        length_function=len,
    )

    chunks = text_splitter.split_documents(documents)

    # Check chunks
    if not chunks:
        raise ValueError(
    "This PDF appears to be scanned/image-based. Please upload a text-selectable PDF."
)

    # Temporary in-memory vector store
    vectorstore = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
    )

    return {
        "num_pages": len(documents),
        "num_chunks": len(chunks),
    }

def get_retriever(document_filter: str = "All Documents"):
    """
    Returns retriever.
    """

    vectorstore = Chroma(
        embedding_function=embeddings,
    )

    search_kwargs = {"k": 4}

    if document_filter and document_filter != "All Documents":
        search_kwargs["filter"] = {"filename": document_filter}

    return vectorstore.as_retriever(search_kwargs=search_kwargs)