from langchain_core.prompts import PromptTemplate
from .langchain_service import get_retriever
from .chat_service import get_llm
import json

def get_document_context(document_filter: str):
    retriever = get_retriever(document_filter)
    vectorstore = retriever.vectorstore
    
    where_clause = {"filename": document_filter} if document_filter and document_filter != "All Documents" else None
    
    try:
        docs = vectorstore.get(where=where_clause)
        if not docs or not docs['documents']:
            return "No content found for this document."
        
        # Limit to first 20 chunks to avoid massive token usage for large PDFs
        content = "\n".join(docs['documents'][:20])
        return content
    except Exception as e:
        return f"Error retrieving document content: {str(e)}"

def generate_notes(document: str):
    llm = get_llm()
    context = get_document_context(document)
    
    prompt = PromptTemplate.from_template(
        "You are an expert study assistant. Generate comprehensive, well-structured study notes based on the following document content. "
        "Use bullet points, bold text for key terms, and logical headings.\n\nContent:\n{context}"
    )
    chain = prompt | llm
    res = chain.invoke({"context": context})
    return res.content

def _parse_json_response(text: str):
    text = text.strip()
    if text.startswith("```json"): text = text[7:]
    elif text.startswith("```"): text = text[3:]
    if text.endswith("```"): text = text[:-3]
    return json.loads(text.strip())

def generate_flashcards(document: str):
    llm = get_llm()
    context = get_document_context(document)
    
    prompt = PromptTemplate.from_template(
        "You are an expert study assistant. Create 5 flashcards based on the following document content. "
        "Output ONLY a valid JSON array of objects, where each object has a 'question' and an 'answer'. "
        "Example: [ {{\"question\": \"...\", \"answer\": \"...\"}} ]\n\nContent:\n{context}"
    )
    chain = prompt | llm
    res = chain.invoke({"context": context})
    
    try:
        return _parse_json_response(res.content)
    except:
        return [{"question": "Error", "answer": "Could not parse flashcards. LLM output was invalid."}]

def generate_quiz(document: str):
    llm = get_llm()
    context = get_document_context(document)
    
    prompt = PromptTemplate.from_template(
        "Create a 5-question multiple choice quiz based on the following content. "
        "Output ONLY a valid JSON array of objects, where each object has: "
        "'question' (string), 'options' (array of 4 strings), and 'answer' (exact string matching one of the options). "
        "Content:\n{context}"
    )
    chain = prompt | llm
    res = chain.invoke({"context": context})
    
    try:
        return _parse_json_response(res.content)
    except:
        return [{"question": "Error generating quiz", "options": ["Error", "Error", "Error", "Error"], "answer": "Error"}]
