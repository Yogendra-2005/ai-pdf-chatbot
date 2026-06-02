import os
from pathlib import Path
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from .langchain_service import get_retriever

# Explicitly point to backend/.env regardless of CWD
_ENV_PATH = Path(__file__).resolve().parent.parent.parent / ".env"
load_dotenv(dotenv_path=_ENV_PATH, override=True)

_SYSTEM_PROMPT = (
    "You are a helpful AI assistant for an AI PDF Chatbot. "
    "Use the following pieces of retrieved context to answer the user's question. "
    "If the answer is not in the context, say that you don't know. "
    "When answering, explicitly mention the source (e.g., 'Source: Page X') "
    "if it is available in the context metadata.\n\nContext: {context}"
)

def get_llm():
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key or api_key == "your_groq_api_key_here":
        raise ValueError(
            "Groq API Key is not set. Click Settings and paste your free key from console.groq.com"
        )
    return ChatGroq(model="llama-3.1-8b-instant", groq_api_key=api_key, temperature=0)


def generate_answer(query: str, document_filter: str = "All Documents"):
    llm = get_llm()
    retriever = get_retriever(document_filter)

    # Retrieve relevant document chunks
    docs = retriever.invoke(query)
    context = "\n\n".join(doc.page_content for doc in docs)

    prompt = ChatPromptTemplate.from_messages([
        ("system", _SYSTEM_PROMPT),
        ("human", "{input}"),
    ])

    chain = prompt | llm | StrOutputParser()
    answer = chain.invoke({"context": context, "input": query})

    # Extract page citations
    sources = []
    for doc in docs:
        page = doc.metadata.get("page", "Unknown")
        source_file = doc.metadata.get("source", "Unknown Document")
        sources.append(f"Page {page} from {os.path.basename(source_file)}")

    return answer, list(set(sources))
