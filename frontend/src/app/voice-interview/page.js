'use client';

import { apiFetch } from '@/utils/api';

import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Video, VideoOff, Play, CheckCircle2, RefreshCw, Volume2, Award, Clock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function VoiceInterviewPage() {
  const { getToken } = useAuth();
  const [role, setRole] = useState('Full Stack Engineer');
  const [interviewType, setInterviewType] = useState('Technical');
  const [difficulty, setDifficulty] = useState('Junior');
  
  const [session, setSession] = useState(null);
  const [transcript, setTranscript] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [userSpeech, setUserSpeech] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const videoRef = useRef(null);
  const recognitionRef = useRef(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
          let current = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            current += event.results[i][0].transcript;
          }
          setUserSpeech(current);
        };

        recognitionRef.current = recognition;
      }
    }
  }, []);

  // Camera toggle
  const toggleCamera = async () => {
    if (cameraActive) {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
      setCameraActive(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraActive(true);
      } catch (err) {
        console.error('Camera access error:', err);
        alert('Could not access camera. Please allow camera permissions in your browser.');
      }
    }
  };

  // Text to Speech
  const speakQuestion = (text) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const startInterview = async () => {
    setLoading(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await apiFetch(`/api/voice-interview/start`, {
        method: 'POST',
        body: JSON.stringify({ role, interviewType, difficulty, durationMinutes: 15 })
      }, getToken);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "The interview request failed. Try again.");
      if (data.success && data.session) {
        setSession(data.session);
        setTranscript(data.session.transcript || []);
        if (data.session.transcript?.[0]) {
          speakQuestion(data.session.transcript[0].text);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. You can type your answer in the box below.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setUserSpeech('');
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const submitAnswer = async () => {
    if (!userSpeech.trim() || !session || loading || evaluating || feedback) return;

    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }

    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/voice-interview/answer`, {
        method: 'POST',
        body: JSON.stringify({
          sessionId: session._id,
          answerText: userSpeech
        })
      }, getToken);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "The interview request failed. Try again.");
      if (data.success) {
        setTranscript(data.transcript);
        setUserSpeech('');
        speakQuestion(data.nextQuestion);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const completeInterview = async () => {
    if (!session || loading || evaluating || feedback) return;
    setEvaluating(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/voice-interview/complete`, {
        method: 'POST',
        body: JSON.stringify({ sessionId: session._id })
      }, getToken);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "The interview request failed. Try again.");
      if (data.success && data.session?.feedback) {
        setFeedback(data.session.feedback);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
          <Volume2 className="w-8 h-8 text-brand-primary" />
          AI Voice & Video Mock Interview
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Simulate high-pressure technical and behavioral interviews with real-time speech interaction and Bar-Raiser performance evaluation.
        </p>
      </div>

      {!session ? (
        /* Configuration Card */
        <div className="max-w-xl mx-auto bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 shadow-sm space-y-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Configure Your Interview Session</h2>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Role</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm focus:ring-2 focus:ring-brand-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Interview Type</label>
              <select
                value={interviewType}
                onChange={(e) => setInterviewType(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm focus:ring-2 focus:ring-brand-primary focus:outline-none"
              >
                <option value="Technical">Technical</option>
                <option value="HR">HR / Culture Fit</option>
                <option value="Behavioral">Behavioral (STAR)</option>
                <option value="System Design">System Design</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm focus:ring-2 focus:ring-brand-primary focus:outline-none"
              >
                <option value="Junior">Junior / Entry</option>
                <option value="Mid">Mid Level</option>
                <option value="Senior">Senior / Lead</option>
              </select>
            </div>
          </div>

          <button
            onClick={startInterview}
            disabled={loading}
            className="w-full py-3 bg-brand-primary text-white rounded-lg font-semibold hover:bg-brand-primary/90 transition flex items-center justify-center gap-2 shadow-sm"
          >
            {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5 fill-current" />}
            Begin Voice Interview
          </button>
        </div>
      ) : (
        /* Live Interview Room */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Video / Camera Preview & Controls */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-4">
              <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center border border-gray-800">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${!cameraActive && 'hidden'}`}
                />
                {!cameraActive && (
                  <div className="text-center text-gray-400 p-4">
                    <VideoOff className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p className="text-xs">Camera preview is off. Click below to enable self-view.</p>
                  </div>
                )}
                <div className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  Live AI Session
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={toggleCamera}
                  className={`p-3 rounded-full border transition ${
                    cameraActive
                      ? 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white'
                      : 'bg-red-50 text-red-600 border-red-200'
                  }`}
                  title={cameraActive ? 'Turn off camera' : 'Turn on camera'}
                >
                  {cameraActive ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
                </button>

                <button
                  onClick={toggleRecording}
                  className={`px-5 py-3 rounded-full font-medium text-sm flex items-center gap-2 shadow-sm transition ${
                    isRecording
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-brand-primary text-white hover:bg-brand-primary/90'
                  }`}
                >
                  {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  {isRecording ? 'Listening (Click to pause)' : 'Speak Answer'}
                </button>
              </div>

              {/* Speech Input Box / Fallback */}
              <div className="pt-2">
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
                  Your Response (Transcribed or Typed):
                </label>
                <textarea
                  rows={4}
                  value={userSpeech}
                  onChange={(e) => setUserSpeech(e.target.value)}
                  placeholder="Your answer will appear here as you speak, or you can type directly..."
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm focus:ring-2 focus:ring-brand-primary focus:outline-none"
                />
                <button
                  onClick={submitAnswer}
                  disabled={loading || evaluating || !!feedback || !userSpeech.trim()}
                  className="mt-2 w-full py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition disabled:opacity-50"
                >
                  {loading ? 'Evaluating & Generating Next...' : 'Submit Answer to Interviewer'}
                </button>
              </div>

              <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                <button
                  onClick={completeInterview}
                  disabled={loading || evaluating || !!feedback || !transcript.some(entry => entry.sender === "user")}
                  className="w-full py-2.5 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded-lg text-sm font-bold hover:opacity-90 transition flex items-center justify-center gap-2"
                >
                  {evaluating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Award className="w-4 h-4" />}
                  Conclude Interview & View Evaluation
                </button>
              </div>
            </div>
          </div>

          {/* Right: Transcript & Evaluation Feedback */}
          <div className="lg:col-span-7 space-y-6">
            {feedback ? (
              /* Performance Report */
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b pb-4 dark:border-gray-700">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Interview Performance Report</h2>
                    <p className="text-xs text-gray-500">Evaluated on structure, technical accuracy, and communication.</p>
                  </div>
                  <div className="flex items-center gap-2 text-2xl font-black text-brand-primary">
                    {feedback.overallScore} / 100
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-100 dark:border-gray-700">
                    <span className="text-xs text-gray-500 dark:text-gray-400">Technical Depth</span>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{feedback.technicalScore}%</p>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-100 dark:border-gray-700">
                    <span className="text-xs text-gray-500 dark:text-gray-400">Communication Clarity</span>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{feedback.communicationScore}%</p>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Executive Summary</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{feedback.summary}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-2">Demonstrated Strengths</h5>
                    <ul className="text-xs text-emerald-900 dark:text-emerald-200 space-y-1 list-disc pl-4">
                      {feedback.strengths?.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-2">Areas for Improvement</h5>
                    <ul className="text-xs text-amber-900 dark:text-amber-200 space-y-1 list-disc pl-4">
                      {feedback.areasForImprovement?.map((a, i) => <li key={i}>{a}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              /* Live Transcript Stream */
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm flex flex-col h-[580px]">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center justify-between">
                  <span>Live Transcript Stream</span>
                  <span className="text-xs text-gray-400 font-normal">Real-time STT</span>
                </h3>

                <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                  {transcript.map((item, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col ${item.sender === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[10px] text-gray-400 mb-1">
                        {item.sender === 'ai' ? 'AI Interviewer' : 'You'}
                      </span>
                      <div
                        className={`p-3.5 rounded-xl max-w-[85%] text-sm leading-relaxed ${
                          item.sender === 'user'
                            ? 'bg-brand-primary text-white rounded-tr-none'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-tl-none'
                        }`}
                      >
                        {item.text}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
