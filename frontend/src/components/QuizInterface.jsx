import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle2, XCircle, BrainCircuit, Loader2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_BACKEND_URL;

export default function QuizInterface({ refreshTrigger }) {
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState('All Documents');
  const [quiz, setQuiz] = useState([]);
  const [answers, setAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/pdf/list`);
        setDocuments(res.data.documents);
      } catch (error) { console.error(error); }
    };
    fetchDocs();
  }, [refreshTrigger]);

  const generateQuiz = async () => {
    setIsLoading(true);
    setQuiz([]);
    setAnswers({});
    setIsSubmitted(false);
    try {
      const res = await axios.post(`${API_URL}/api/study/quiz`, { document: selectedDocument });      setQuiz(res.data.quiz);
    } catch (e) {
      console.error(e);
      alert("Error generating quiz.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (qIdx, opt) => {
    if (isSubmitted) return;
    setAnswers(prev => ({ ...prev, [qIdx]: opt }));
  };

  const calculateScore = () => {
    let score = 0;
    quiz.forEach((q, i) => {
      if (answers[i] === q.answer) score++;
    });
    return score;
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6 min-h-[600px] ring-1 ring-slate-900/5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
        <h2 className="text-xl font-bold text-slate-800">Knowledge Check</h2>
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

      <div className="mb-8">
        <button 
          onClick={generateQuiz}
          disabled={isLoading}
          className="flex items-center px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl hover:from-purple-600 hover:to-indigo-700 font-semibold shadow-md transition-all w-full sm:w-auto justify-center"
        >
          {isLoading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <BrainCircuit className="w-5 h-5 mr-2" />}
          {isLoading ? "Generating Quiz..." : "Generate AI Quiz"}
        </button>
      </div>

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <p className="text-sm font-medium animate-pulse">Designing challenging questions...</p>
        </div>
      )}

      {quiz.length > 0 && !isLoading && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {quiz.map((q, idx) => (
            <div key={idx} className="bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-sm">
              <p className="font-semibold text-slate-800 mb-4">{idx + 1}. {q.question}</p>
              <div className="space-y-2">
                {q.options.map((opt, oIdx) => {
                  const isSelected = answers[idx] === opt;
                  const isCorrect = isSubmitted && opt === q.answer;
                  const isWrong = isSubmitted && isSelected && opt !== q.answer;
                  
                  let bgClass = "bg-white hover:bg-slate-100 border-slate-200";
                  let textClass = "text-slate-700";
                  if (isSelected && !isSubmitted) bgClass = "bg-purple-50 border-purple-500 ring-1 ring-purple-500";
                  if (isCorrect) {
                    bgClass = "bg-green-50 border-green-500 ring-1 ring-green-500";
                    textClass = "text-green-800 font-medium";
                  }
                  if (isWrong) {
                    bgClass = "bg-red-50 border-red-500 ring-1 ring-red-500";
                    textClass = "text-red-800 font-medium";
                  }

                  return (
                    <button
                      key={oIdx}
                      onClick={() => handleSelect(idx, opt)}
                      className={`w-full text-left p-4 rounded-lg border transition-all flex justify-between items-center ${bgClass}`}
                    >
                      <span className={`text-sm ${textClass}`}>{opt}</span>
                      {isCorrect && <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 ml-2" />}
                      {isWrong && <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 ml-2" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {!isSubmitted ? (
             <button 
               onClick={() => setIsSubmitted(true)}
               disabled={Object.keys(answers).length !== quiz.length}
               className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors shadow-lg"
             >
               Submit Answers
             </button>
          ) : (
            <div className="bg-gradient-to-br from-green-400 to-emerald-600 p-8 rounded-xl text-center text-white shadow-xl">
              <h3 className="text-3xl font-bold mb-2">Quiz Complete!</h3>
              <p className="text-lg opacity-90">You scored <span className="font-extrabold text-2xl">{calculateScore()}</span> out of {quiz.length}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
