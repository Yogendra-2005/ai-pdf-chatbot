import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Book, Layers, Loader2 } from 'lucide-react';
const API_URL = import.meta.env.VITE_BACKEND_URL;

export default function StudyInterface({ refreshTrigger }) {
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState('All Documents');
  const [notes, setNotes] = useState('');
  const [flashcards, setFlashcards] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeView, setActiveView] = useState('notes'); // notes | flashcards

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/pdf/list`);
        setDocuments(res.data.documents);
      } catch (error) { console.error(error); }
    };
    fetchDocs();
  }, [refreshTrigger]);

  const generateContent = async (type) => {
    setIsLoading(true);
    try {
      if (type === 'notes') {
        const res = await axios.post(`${API_URL}/api/study/notes`, { document: selectedDocument });
        setNotes(res.data.notes);
        setActiveView('notes');
      } else {
        const res = await axios.post(`${API_URL}/api/study/flashcards`, { document: selectedDocument });
        setFlashcards(res.data.flashcards);
        setActiveView('flashcards');
      }
    } catch (e) {
      console.error(e);
      alert("Error generating content.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6 min-h-[600px] ring-1 ring-slate-900/5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
        <h2 className="text-xl font-bold text-slate-800">Study Center</h2>
        <div className="relative">
          <select 
            value={selectedDocument}
            onChange={(e) => setSelectedDocument(e.target.value)}
            className="appearance-none bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="All Documents">All Documents</option>
            {documents.map((doc, idx) => (
              <option key={idx} value={doc.filename}>{doc.filename}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
          </div>
        </div>
      </div>

      <div className="flex space-x-4 mb-6">
        <button 
          onClick={() => generateContent('notes')}
          disabled={isLoading}
          className="flex items-center px-4 py-2 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 border border-primary-200 font-medium transition-colors shadow-sm"
        >
          <Book className="w-4 h-4 mr-2" /> Generate Notes
        </button>
        <button 
          onClick={() => generateContent('flashcards')}
          disabled={isLoading}
          className="flex items-center px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 border border-indigo-200 font-medium transition-colors shadow-sm"
        >
          <Layers className="w-4 h-4 mr-2" /> Generate Flashcards
        </button>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <Loader2 className="w-10 h-10 animate-spin mb-4 text-primary-500" />
          <p className="text-sm font-medium">AI is reading your document and generating {activeView}...</p>
        </div>
      ) : (
        <div className="bg-slate-50 rounded-xl p-6 border border-slate-100 shadow-inner min-h-[400px]">
          {activeView === 'notes' && notes ? (
            <div className="prose prose-slate max-w-none whitespace-pre-wrap text-sm text-slate-700">
              {notes}
            </div>
          ) : activeView === 'flashcards' && flashcards.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {flashcards.map((fc, i) => (
                <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow group cursor-pointer relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                  <p className="font-semibold text-slate-700 mb-2 pl-2">Q: {fc.question}</p>
                  <div className="pl-2 mt-4">
                    <p className="text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity bg-indigo-50 p-3 rounded-lg border border-indigo-100 text-sm">
                      <span className="font-bold text-indigo-600">A:</span> {fc.answer}
                    </p>
                    <p className="text-xs text-indigo-400 mt-2 group-hover:hidden text-center italic border border-dashed border-indigo-200 py-2 rounded-lg">Hover to reveal answer</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
             <div className="flex flex-col items-center justify-center h-full py-20 text-slate-400">
               <Layers className="w-12 h-12 mb-3 text-slate-300" />
               <p className="text-center">Select a document and click generate to create AI study materials.</p>
             </div>
          )}
        </div>
      )}
    </div>
  );
}
