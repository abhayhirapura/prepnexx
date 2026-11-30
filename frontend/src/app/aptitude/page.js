'use client';

import { apiFetch } from '@/utils/api';

import React, { useState, useEffect } from 'react';
import { Calculator, CheckCircle2, XCircle, HelpCircle, ArrowRight, RotateCcw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const CATEGORIES = [
  'All',
  'Quantitative Aptitude',
  'Logical Reasoning',
  'Verbal Ability',
  'Data Interpretation'
];

export default function AptitudePage() {
  const { user, loading: authLoading, getToken } = useAuth();
  const [topic, setTopic] = useState("");
  const [topics, setTopics] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [history, setHistory] = useState(null);
  const [historyError, setHistoryError] = useState(null);
  const [difficulty, setDifficulty] = useState("All");
  const [answer, setAnswer] = useState(null);
  const [attemptId, setAttemptId] = useState(null);
  const [savingAnswer, setSavingAnswer] = useState(false);
  const [answerError, setAnswerError] = useState(null);
  const [complete, setComplete] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [requestState, setRequestState] = useState({ loading: true, error: null });
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const fetchQuestions = async (signal) => {
    setRequestState({ loading: true, error: null });
    try {
      const res = await apiFetch(`/api/aptitude/questions?${new URLSearchParams({ category: selectedCategory, difficulty, topic, page: String(page) })}`, { signal }, getToken);
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Unable to load questions.');
      if (signal?.aborted) return;
      setQuestions(data.questions);
      setTopics(data.topics);
      setPages(Math.max(1, Math.ceil(data.total / data.limit)));
      setCurrentIdx(0);
      setSelectedOption(null);
      setSubmitted(false);
      setScore(0);
      setAnswer(null);
      setAttemptId(null);
      setComplete(false);
      setAnswerError(null);
      setRequestState({ loading: false, error: null });
    } catch (err) {
      if (!signal?.aborted) setRequestState({ loading: false, error: err.message });
    }
  };

  useEffect(() => {
    if (authLoading) return;
    const controller = new AbortController();
    fetchQuestions(controller.signal);
    return () => controller.abort();
  }, [selectedCategory, difficulty, topic, page, user?.clerkId, authLoading]);

  async function loadHistory() {
    setHistoryError(null);
    try {
      const res = await apiFetch('/api/aptitude/attempts', {}, getToken);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Unable to load your aptitude history.');
      setHistory(data);
    } catch (err) {
      setHistoryError(err.message);
    }
  }

  const currentQ = questions[currentIdx];

  const handleSelectOption = (key) => {
    if (!submitted && !savingAnswer && !attemptId) setSelectedOption(key);
  };

  const handleSubmitAnswer = async () => {
    if (!selectedOption || submitted || savingAnswer) return;
    const id = attemptId || crypto.randomUUID();
    setAttemptId(id);
    setSavingAnswer(true);
    setAnswerError(null);
    try {
      const res = await apiFetch('/api/aptitude/attempts', {
        method: 'POST',
        body: JSON.stringify({ questionId: currentQ._id, selectedOption, attemptId: id })
      }, getToken);
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Unable to record this answer.');
      setAnswer(result);
      setSubmitted(true);
      if (result.correct) setScore(previous => previous + 1);
    } catch (error) {
      setAnswerError(error.message);
    } finally {
      setSavingAnswer(false);
    }
  };

  const handleNext = () => {
    if (currentIdx === questions.length - 1) {
      setComplete(true);
      return;
    }
    setCurrentIdx(previous => previous + 1);
    setSelectedOption(null);
    setSubmitted(false);
    setAnswer(null);
    setAttemptId(null);
  };

  if (requestState.loading) {
    return <p className="p-6" role="status">Loading questions…</p>;
  }
  if (requestState.error) {
    return (
      <div className="space-y-3 p-6">
        <p role="alert">{requestState.error}</p>
        <button type="button" className="font-semibold text-brand-primary" onClick={() => fetchQuestions()}>Try again</button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
          <Calculator className="w-8 h-8 text-brand-primary" />
          Aptitude & Reasoning Practice
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Master quantitative, analytical, logical, and verbal reasoning rounds for top product and service MNCs.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            disabled={savingAnswer}
            onClick={() => { setSelectedCategory(cat); setTopic(""); setPage(1); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              selectedCategory === cat
                ? 'bg-brand-primary text-white shadow-sm'
                : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <label className="flex items-center gap-2 text-sm">
        Difficulty
        <select value={difficulty} disabled={savingAnswer} onChange={event => { setDifficulty(event.target.value); setPage(1); }} className="rounded border p-2 dark:bg-gray-800">
          {['All', 'Easy', 'Medium', 'Hard'].map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm">
        Topic
        <select value={topic} disabled={savingAnswer} onChange={event => { setTopic(event.target.value); setPage(1); }}
          className="rounded border p-2 dark:bg-gray-800">
          <option value="">All topics</option>
          {topics.map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      {answerError && <p role="alert" className="text-sm text-red-600">{answerError}</p>}
      {/* Quiz Card */}
      {complete ? (
        <div className="space-y-3 rounded-xl border p-8">
          <p className="font-bold">Practice complete · {score} of {questions.length} correct</p>
          <button type="button" onClick={() => fetchQuestions()} className="text-brand-primary font-semibold">Practice again</button>
        </div>
      ) : currentQ ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span className="font-semibold uppercase tracking-wider text-brand-primary">
              {currentQ.category} • {currentQ.topic}
            </span>
            <span>
              Question {currentIdx + 1} of {questions.length}
            </span>
          </div>

          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            {currentQ.questionText}
          </h2>

          {/* Options */}
          <div className="space-y-3">
            {currentQ.options?.map((opt) => {
              const isSelected = selectedOption === opt.optionKey;
              const isCorrect = answer?.correctAnswer === opt.optionKey;

              let btnStyle = 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50';
              if (submitted) {
                if (isCorrect) {
                  btnStyle = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300';
                } else if (isSelected) {
                  btnStyle = 'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300';
                }
              } else if (isSelected) {
                btnStyle = 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold';
              }

              return (
                <button
                  key={opt.optionKey}
                  onClick={() => handleSelectOption(opt.optionKey)}
                  className={`w-full p-4 rounded-xl border text-left text-sm flex items-center justify-between transition ${btnStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center font-bold text-xs">
                      {opt.optionKey}
                    </span>
                    <span>{opt.text}</span>
                  </div>

                  {submitted && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                  {submitted && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-500" />}
                </button>
              );
            })}
          </div>

          {/* Explanation Banner */}
          {submitted && answer?.explanation && (
            <div className="p-4 bg-gray-50 dark:bg-gray-700/40 rounded-xl border border-gray-200 dark:border-gray-700 text-sm space-y-1">
              <span className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-brand-primary" />
                Explanation:
              </span>
              <p className="text-gray-600 dark:text-gray-300">{answer?.explanation}</p>
            </div>
          )}

          {/* Action Row */}
          <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-gray-700">
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              Score: {score} / {questions.length}
            </span>

            {!submitted ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={!selectedOption || savingAnswer}
                className="px-6 py-2.5 bg-brand-primary text-white rounded-lg text-sm font-semibold hover:bg-brand-primary/90 transition disabled:opacity-50"
              >
                {savingAnswer ? "Saving…" : "Submit Answer"}
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="px-6 py-2.5 bg-brand-primary text-white rounded-lg text-sm font-semibold hover:bg-brand-primary/90 transition flex items-center gap-2"
              >
                {currentIdx < questions.length - 1 ? 'Next Question' : 'Complete Quiz'}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center text-gray-500">
          No questions match these filters.
        </div>
      )}
      {pages > 1 && (
        <nav aria-label="Aptitude question pages" className="flex items-center justify-between text-sm">
          <button type="button" disabled={savingAnswer || page <= 1} onClick={() => setPage(page - 1)}>Previous set</button>
          <span>Set {page} of {pages}</span>
          <button type="button" disabled={savingAnswer || page >= pages} onClick={() => setPage(page + 1)}>Next set</button>
        </nav>
      )}
      <section className="space-y-3 rounded-xl border p-5">
        <button type="button" className="font-semibold text-brand-primary" onClick={loadHistory}>Load previous attempts</button>
        {historyError && <p role="alert">{historyError}</p>}
        {history && (
          <>
            {history.attempts.length ? (
              <ul className="space-y-2 text-sm">
                {history.attempts.map(attempt => (
                  <li key={attempt._id}>{attempt.questionId?.questionText || 'Question unavailable'} · {attempt.correct ? 'Correct' : 'Incorrect'}</li>
                ))}
              </ul>
            ) : <p>No recorded attempts.</p>}
            {history.weakTopics.length > 0 && (
              <p className="text-sm">Topics to review · {history.weakTopics.map(item => `${item.topic} (${Math.round(item.accuracy * 100)}%)`).join(', ')}</p>
            )}
          </>
        )}
      </section>
    </div>
  );
}
