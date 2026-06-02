import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PDFUploader from './components/PDFUploader';
import ChatInterface from './components/ChatInterface';
import StudyInterface from './components/StudyInterface';
import QuizInterface from './components/QuizInterface';
import { BookOpen, MessageSquare, Book, BrainCircuit, X, Key, Info, Code, Check, AlertTriangle } from 'lucide-react';
const API_URL = import.meta.env.VITE_BACKEND_URL;

function App() {
  const [hasUploaded, setHasUploaded] = useState(false);
  const [uploadCount, setUploadCount] = useState(0);
  const [activeTab, setActiveTab] = useState('chat');

  // Modals state
  const [showDocModal, setShowDocModal] = useState(false);
  const [showAPIModal, setShowAPIModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Settings State
  const [apiKey, setApiKey] = useState('');
  const [savedApiKey, setSavedApiKey] = useState('');
  const [isApiKeySet, setIsApiKeySet] = useState(false);
  const [settingsStatus, setSettingsStatus] = useState(null); // 'success' | 'error' | null
  const [settingsMessage, setSettingsMessage] = useState('');

  const handleUploadSuccess = () => {
    setHasUploaded(true);
    setUploadCount(prev => prev + 1);
  };

  // Fetch settings on load and when Settings modal opens
  const fetchSettings = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/settings`);
      setIsApiKeySet(response.data.groq_api_key_set);
      setSavedApiKey(response.data.groq_api_key);
    } catch (error) {
      console.error("Error fetching settings:", error);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveApiKey = async (e) => {
    e.preventDefault();
    if (!apiKey.trim()) {
      setSettingsStatus('error');
      setSettingsMessage('API Key cannot be empty');
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/api/settings`, {
        groq_api_key: apiKey.trim()
      });
      if (response.data.status === 'success') {
        setSettingsStatus('success');
        setSettingsMessage('API Key saved successfully! The backend has updated.');
        setApiKey('');
        fetchSettings();
        setTimeout(() => {
          setSettingsStatus(null);
          setShowSettingsModal(false);
        }, 1500);
      } else {
        setSettingsStatus('error');
        setSettingsMessage(response.data.message || 'Failed to save API key');
      }
    } catch (error) {
      setSettingsStatus('error');
      setSettingsMessage('Error connecting to backend server');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-primary-200 selection:text-primary-900 relative">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-primary-500 p-2 rounded-lg shadow text-white">
                <BookOpen className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
                AI PDF Chatbot
              </h1>
            </div>
            <nav className="flex space-x-6 sm:space-x-8">
              <button 
                onClick={() => setShowDocModal(true)} 
                className="text-slate-600 hover:text-primary-600 text-sm font-medium transition-colors"
              >
                Documentation
              </button>
              <button 
                onClick={() => setShowAPIModal(true)} 
                className="text-slate-600 hover:text-primary-600 text-sm font-medium transition-colors"
              >
                API
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
            Chat with any <span className="text-primary-600">Document</span>
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Upload your PDFs and instantly get answers to your questions. Powered by advanced RAG and AI.
          </p>
        </div>

        <div className="grid md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-4 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 ring-1 ring-slate-900/5">
              <h3 className="text-lg font-semibold text-slate-900 mb-2">1. Upload Document</h3>
              <p className="text-sm text-slate-500 mb-6">Drop a PDF file to begin analysis and embedding.</p>
              <PDFUploader onUploadSuccess={handleUploadSuccess} />
            </div>
            
            <div className="bg-gradient-to-br from-primary-500 to-primary-700 p-6 rounded-2xl shadow-lg text-white ring-1 ring-black/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
              <h3 className="text-lg font-bold mb-2 relative z-10">Pro Tip</h3>
              <p className="text-primary-50 text-sm relative z-10">
                Our AI highlights exactly which page the answer came from so you can verify the information yourself!
              </p>
            </div>
          </div>
          
          <div className="md:col-span-8">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-2 mb-6 flex space-x-2">
              <button 
                onClick={() => setActiveTab('chat')}
                className={`flex-1 flex items-center justify-center py-3 rounded-xl text-sm font-semibold transition-colors ${activeTab === 'chat' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                <MessageSquare className="w-4 h-4 mr-2" /> Chat
              </button>
              <button 
                onClick={() => setActiveTab('study')}
                className={`flex-1 flex items-center justify-center py-3 rounded-xl text-sm font-semibold transition-colors ${activeTab === 'study' ? 'bg-primary-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                <Book className="w-4 h-4 mr-2" /> Study Notes
              </button>
              <button 
                onClick={() => setActiveTab('quiz')}
                className={`flex-1 flex items-center justify-center py-3 rounded-xl text-sm font-semibold transition-colors ${activeTab === 'quiz' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                <BrainCircuit className="w-4 h-4 mr-2" /> Take Quiz
              </button>
            </div>
            
            {activeTab === 'chat' && <ChatInterface refreshTrigger={uploadCount} />}
            {activeTab === 'study' && <StudyInterface refreshTrigger={uploadCount} />}
            {activeTab === 'quiz' && <QuizInterface refreshTrigger={uploadCount} />}
          </div>
        </div>
      </main>

      {/* DOCUMENTATION MODAL */}
      {showDocModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <div className="flex items-center space-x-2 text-primary-600">
                <Info className="h-6 w-6" />
                <h3 className="text-xl font-bold text-slate-900">User Documentation</h3>
              </div>
              <button 
                onClick={() => setShowDocModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <section className="space-y-2">
                <h4 className="text-base font-bold text-slate-800">🚀 Getting Started</h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Welcome to AI PDF Chatbot, your personal study companion. It uses state-of-the-art retrieval-augmented generation (RAG) to read, embed, and answer questions using your PDF files.
                </p>
                <ol className="list-decimal pl-5 text-sm text-slate-600 space-y-1">
                  <li>Browse or drag-and-drop a PDF into the uploader on the left side.</li>
                  <li>Click <strong>Upload</strong>. The app will chunk your PDF and store its vector representations locally.</li>
                  <li>Use the tabs on the right side to Chat, generate Study Notes/Flashcards, or take a customized Quiz!</li>
                </ol>
              </section>

              <section className="space-y-2">
                <h4 className="text-base font-bold text-slate-800">💬 Chat Interface & Citations</h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Ask any questions about your PDF. The AI returns direct answers and lists the exact pages of the document where it retrieved the information, helping you verify facts quickly.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-base font-bold text-slate-800">📝 Study Notes & Interactive Flashcards</h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Switch to the <strong>Study Notes</strong> tab to automatically summarize key takeaways, terms, and highlights from your uploaded document. Hover over the interactive flashcards to reveal the hidden definitions and answers generated from your text.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-base font-bold text-slate-800">🧠 AI Quiz Generator</h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Ready to test your knowledge? Click <strong>Take Quiz</strong> to generate a 5-question multiple choice test based on your document's text. You'll receive real-time correct/incorrect highlights and a final score scorecard!
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="text-base font-bold text-slate-800">🎙️ Voice Assistant</h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Inside the chat tab, click the <strong>Microphone icon</strong> to dictate your questions out loud. When the AI responds, you can click the <strong>Speaker icon</strong> to have the response read aloud to you using text-to-speech!
                </p>
              </section>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex justify-end">
              <button 
                onClick={() => setShowDocModal(false)}
                className="bg-slate-900 hover:bg-slate-850 text-white font-semibold py-2 px-6 rounded-xl text-sm transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* API MODAL */}
      {showAPIModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <div className="flex items-center space-x-2 text-indigo-600">
                <Code className="h-6 w-6" />
                <h3 className="text-xl font-bold text-slate-900">Developer API Specification</h3>
              </div>
              <button 
                onClick={() => setShowAPIModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <p className="text-sm text-slate-600">
                AI PDF Chatbot is backed by a fully documented FastAPI backend server. You can integrate it with outer scripts using standard REST requests:
              </p>

              <div className="space-y-4">
                <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                  <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex justify-between items-center">
                    <span className="font-mono text-xs font-bold text-green-700 bg-green-50 px-2 py-1 rounded">POST /api/pdf/upload</span>
                    <span className="text-xs text-slate-500 font-medium">Upload & process PDF</span>
                  </div>
                  <div className="p-3 bg-slate-900 text-slate-300 font-mono text-xs overflow-x-auto">
                    curl -X POST "http://localhost:8000/api/pdf/upload" \<br />
                    &nbsp;&nbsp;-H "Content-Type: multipart/form-data" \<br />
                    &nbsp;&nbsp;-F "file=@/path/to/document.pdf"
                  </div>
                </div>

                <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                  <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex justify-between items-center">
                    <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded">POST /api/chat/</span>
                    <span className="text-xs text-slate-500 font-medium">Query with RAG context</span>
                  </div>
                  <div className="p-3 bg-slate-900 text-slate-300 font-mono text-xs overflow-x-auto">
                    curl -X POST "http://localhost:8000/api/chat/" \<br />
                    &nbsp;&nbsp;-H "Content-Type: application/json" \<br />
                    &nbsp;&nbsp;-d "&lt;JSON payload&gt;"
                  </div>
                </div>

                <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                  <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex justify-between items-center">
                    <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-1 rounded">POST /api/study/notes</span>
                    <span className="text-xs text-slate-500 font-medium">Generate formatted study notes</span>
                  </div>
                  <div className="p-3 bg-slate-900 text-slate-300 font-mono text-xs overflow-x-auto">
                    curl -X POST "http://localhost:8000/api/study/notes" \<br />
                    &nbsp;&nbsp;-H "Content-Type: application/json" \<br />
                    &nbsp;&nbsp;-d '&lt;JSON payload&gt;'
                  </div>
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex justify-end">
              <button 
                onClick={() => setShowAPIModal(false)}
                className="bg-slate-900 hover:bg-slate-850 text-white font-semibold py-2 px-6 rounded-xl text-sm transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}


    </div>
  );
}

export default App;
