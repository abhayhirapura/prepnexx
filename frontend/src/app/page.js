'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  Terminal, 
  MessageSquare, 
  BookOpen, 
  FileText, 
  CheckCircle2, 
  Plus, 
  Minus, 
  Star, 
  Sparkles,
  Users,
  Award,
  ThumbsUp
} from 'lucide-react';
import { useAuth } from '@clerk/nextjs';

export default function Home() {
  const { isLoaded, isSignedIn: user } = useAuth();
  
  // State for FAQ accordions
  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    {
      q: "How does the AI Mock Interview evaluate my answers?",
      a: "Our mock interview utilizes Groq AI Cloud API with advanced prompt templates. It parses the transcript of your responses to evaluate your technical accuracy, communication structure, vocabulary, and grammar, delivering a detailed evaluation report instantly."
    },
    {
      q: "Is there a limit on how many practice questions I can solve?",
      a: "Create an account to open the practice library. AI interviews and compiler runs depend on the availability of their providers."
    }
  ];

  const features = [
    {
      icon: MessageSquare,
      title: "AI Mock Interviews",
      desc: "Participate in HR, Technical, or Behavioral mock interviews. Groq AI asks dynamic follow-up questions and grades communication and grammar.",
      color: "bg-purple-500/10 text-purple-500 border-purple-500/20",
      link: "/mock-interview"
    },
    {
      icon: BookOpen,
      title: "Smart Question Bank",
      desc: "Unlock company-wise, role-wise, and subject-wise questions. Filter by difficulty, save bookmarks, and solve trending daily sets.",
      color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
      link: "/question-bank"
    }
  ];

  return (
    <div className="w-full bg-white dark:bg-brand-bgDark overflow-x-hidden font-sans">
      
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-24 pb-16 px-6 bg-gradient-to-b from-brand-primary/5 via-transparent to-transparent">
        {/* Floating Shapes */}
        <div className="absolute top-1/4 left-10 w-72 h-72 rounded-full bg-brand-primary/10 blur-3xl -z-10 animate-pulse-slow"></div>
        <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-brand-secondary/10 blur-3xl -z-10 animate-pulse-slow"></div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Hero Left Content */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full border border-brand-primary/20 bg-brand-primary/5 text-brand-primary font-semibold text-xs tracking-wide">
              <Sparkles size={12} />
              <span>✨ AI-Powered Interview Preparation</span>
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-none text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
              Practice Smarter. <br />
              Get Hired Faster. <br />
              with <span className="bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">PrepNexx</span>.
            </h1>

            <p className="text-base sm:text-lg text-brand-textLightSecondary dark:text-brand-textDarkSecondary font-medium leading-relaxed max-w-lg">
              PrepNexx helps students and developers crack technical interviews. Train with chat-based AI mock interviews and study smart question banks.
            </p>

            {isLoaded && <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
              <Link 
                href={user ? "/dashboard" : "/signup"}
                className="inline-flex items-center justify-center space-x-2 bg-brand-primary hover:bg-brand-primary/95 text-white font-semibold px-8 py-3.5 rounded-xl shadow-soft-glow transition-all text-sm group"
              >
                <span>{user ? "Go to Dashboard" : "Get Started"}</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link 
                href={user ? "/coderoom" : "/signin"}
                className="inline-flex items-center justify-center space-x-2 border border-brand-borderLight dark:border-brand-borderDark hover:bg-slate-50 dark:hover:bg-slate-800 text-brand-textLightPrimary dark:text-brand-textDarkPrimary font-semibold px-8 py-3.5 rounded-xl transition-all text-sm"
              >
                <span>{user ? "Continue Preparation" : "Sign In"}</span>
              </Link>
              <Link href={user ? "/profile" : "/signup"} className="inline-flex items-center justify-center px-4 py-3.5 text-sm font-semibold text-brand-primary">
                {user ? "My Profile" : "Sign Up"}
              </Link>
            </div>}

            {/* Ratings and Real Features */}
            <div className="flex items-center space-x-6 pt-4 border-t border-brand-borderLight/30 dark:border-brand-borderDark/30">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} size={16} className="fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-xs font-semibold text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
                Comprehensive AI Career & Placement Platform
              </p>
            </div>
          </motion.div>

          {/* Hero Right Floating Dashboard Graphic */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative flex items-center justify-center"
          >
            {/* Main Mock Image Container */}
            <div className="w-[90%] max-w-[450px] aspect-square rounded-[30px] bg-slate-100 dark:bg-slate-800 overflow-hidden shadow-2xl border border-brand-borderLight/40 dark:border-brand-borderDark/40">
              <img 
                src="https://images.unsplash.com/photo-1607799279861-4dd421887fb3?q=80&w=600&auto=format&fit=crop" 
                alt="Developer practicing coding" 
                className="w-full h-full object-cover grayscale brightness-95 contrast-105"
              />
            </div>

            {/* Floating Card 1: Mock Interview */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
              className="absolute -top-4 -left-2 glass-panel p-4 rounded-premium shadow-xl border border-white/40 dark:border-slate-800/40 w-48"
            >
              <div className="flex items-center space-x-2">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></div>
                <span className="text-2xs font-bold uppercase tracking-wider text-brand-textLightSecondary dark:text-brand-textDarkSecondary">Mock Interview Preview</span>
              </div>
              <p className="text-xs font-extrabold mt-1 text-brand-textLightPrimary dark:text-brand-textDarkPrimary">Behavioral Round</p>
              <div className="flex justify-between items-center mt-3 pt-2 border-t border-brand-borderLight/20 dark:border-brand-borderDark/20">
                <span className="text-3xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary">Duration: 15m</span>
                <span className="text-3xs text-brand-primary font-bold">Start →</span>
              </div>
            </motion.div>

            {/* Floating Card 2: AI Code Optimization */}
            <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut", delay: 0.5 }}
              className="absolute bottom-6 -left-8 glass-panel p-4 rounded-premium shadow-xl border border-white/40 dark:border-slate-800/40 w-44"
            >
              <span className="text-3xs uppercase tracking-wider font-bold text-brand-textLightSecondary dark:text-brand-textDarkSecondary">Sample Code Review</span>
              <p className="text-2xl font-extrabold mt-1 text-brand-textLightPrimary dark:text-brand-textDarkPrimary">95<span className="text-xs text-brand-textLightSecondary font-normal">/100</span></p>
              <p className="text-3xs text-emerald-500 font-bold mt-1">✨ O(N) Optimal</p>
            </motion.div>

            {/* Floating Card 3: Coding Progress */}
            <motion.div 
              animate={{ x: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 5.5, ease: "easeInOut", delay: 0.2 }}
              className="absolute top-1/3 -right-6 glass-panel p-4 rounded-premium shadow-xl border border-white/40 dark:border-slate-800/40 w-48"
            >
              <span className="text-3xs uppercase tracking-wider font-bold text-brand-textLightSecondary dark:text-brand-textDarkSecondary">Sample Coding Progress</span>
              <p className="text-sm font-extrabold mt-1 text-brand-textLightPrimary dark:text-brand-textDarkPrimary">120 Solved Problems</p>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-brand-primary h-full rounded-full" style={{ width: '65%' }}></div>
              </div>
              <p className="text-3xs text-emerald-500 font-bold mt-1.5">+35% this week</p>
            </motion.div>

            {/* Floating Card 4: Offer Prep */}
            <motion.div 
              className="absolute -bottom-4 right-4 glass-panel p-3.5 rounded-premium shadow-xl border border-white/40 dark:border-slate-800/40 text-center w-36"
            >
              <span className="text-3xs uppercase tracking-wider font-bold text-brand-textLightSecondary dark:text-brand-textDarkSecondary">Interview Prep</span>
              <p className="text-xs font-extrabold text-brand-primary mt-1">AI Evaluated</p>
              <span className="text-3xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary">Instant Feedback</span>
            </motion.div>

          </motion.div>

        </div>
      </section>

      {/* 2. TRUSTED BY COMPANIES */}
      <section className="py-12 border-t border-b border-brand-borderLight/30 dark:border-brand-borderDark/30 bg-slate-50/50 dark:bg-slate-900/10">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-xs font-bold uppercase tracking-wider text-brand-textLightSecondary dark:text-brand-textDarkSecondary mb-8">
            Company preparation topics
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 opacity-40 dark:opacity-20 grayscale">
            <span className="font-display font-extrabold text-xl">Google</span>
            <span className="font-display font-extrabold text-xl">Microsoft</span>
            <span className="font-display font-extrabold text-xl">Amazon</span>
            <span className="font-display font-extrabold text-xl">Adobe</span>
            <span className="font-display font-extrabold text-xl">Infosys</span>
            <span className="font-display font-extrabold text-xl">TCS</span>
            <span className="font-display font-extrabold text-xl">Wipro</span>
            <span className="font-display font-extrabold text-xl">Accenture</span>
          </div>
        </div>
      </section>

      {/* 3. FEATURES GRID */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-16 space-y-4">
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
            Everything You Need to Crack Interviews
          </h2>
          <p className="text-sm sm:text-base text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
            All AI-powered preparation features packed into a single developer-friendly workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feat, index) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                whileHover={{ y: -8 }}
                className="glass-panel p-6 rounded-premium border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${feat.color}`}>
                    <Icon size={20} />
                  </div>
                  <h3 className="font-display font-bold text-lg text-brand-textLightPrimary dark:text-brand-textDarkPrimary">{feat.title}</h3>
                  <p className="text-xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary leading-relaxed">{feat.desc}</p>
                </div>
                <Link 
                  href={feat.link}
                  className="mt-6 inline-flex items-center text-xs font-semibold text-brand-primary hover:text-brand-primary/95 group"
                >
                  <span>Practice Now</span>
                  <ArrowRight size={12} className="ml-1 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 4. WHY CHOOSE PREPNEX */}
      <section className="py-20 bg-slate-50/50 dark:bg-slate-900/10 border-t border-b border-brand-borderLight/30 dark:border-brand-borderDark/30 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
                Why Practice on PrepNexx?
              </h2>
              <p className="text-sm sm:text-base text-brand-textLightSecondary dark:text-brand-textDarkSecondary leading-relaxed">
                Traditional interview practice is static. PrepNexx makes preparation dynamic and tailored to your specific performance curves.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mt-1">
                  <CheckCircle2 size={14} />
                </div>
                <div>
                  <h4 className="font-display font-bold text-base text-brand-textLightPrimary dark:text-brand-textDarkPrimary">Real Interview Experience</h4>
                  <p className="text-xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary mt-1 leading-relaxed">
                    Our AI Mock interviews adapt based on your answers. You get asked domain and company specific questions with instant score feedback.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mt-1">
                  <CheckCircle2 size={14} />
                </div>
                <div>
                  <h4 className="font-display font-bold text-base text-brand-textLightPrimary dark:text-brand-textDarkPrimary">Instant AI Code Optimization</h4>
                  <p className="text-xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary mt-1 leading-relaxed">
                    Receive detailed complexity reviews (Time and Space) and optimized refactored rewrites for any code submitted inside CodeRoom.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mt-1">
                  <CheckCircle2 size={14} />
                </div>
                <div>
                  <h4 className="font-display font-bold text-base text-brand-textLightPrimary dark:text-brand-textDarkPrimary">Tailored Company Lists</h4>
                  <p className="text-xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary mt-1 leading-relaxed">
                    Practice questions tagged for company preparation and review the associated topics.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Graphical Illustration Container */}
          <div className="flex items-center justify-center">
            <div className="w-full max-w-md aspect-[4/3] rounded-premium bg-slate-100 dark:bg-slate-800 p-6 shadow-xl border border-brand-borderLight dark:border-brand-borderDark relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/10 rounded-full blur-2xl"></div>
              
              <div className="space-y-4">
                <span className="text-3xs uppercase tracking-wider text-brand-primary font-bold">Sample Feedback Analytics</span>
                <h4 className="font-display font-bold text-lg text-brand-textLightPrimary dark:text-brand-textDarkPrimary">Interview Strengths Analysis</h4>
                
                <div className="space-y-3 pt-2">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>Communication Clariity</span>
                      <span>85%</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                      <div className="bg-brand-primary h-full" style={{ width: '85%' }}></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>Technical Problem Solving</span>
                      <span>92%</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                      <div className="bg-brand-secondary h-full" style={{ width: '92%' }}></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>Grammar & Vocabulary</span>
                      <span>78%</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                      <div className="bg-brand-accent h-full" style={{ width: '78%' }}></div>
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-brand-cardDark p-3 rounded-xl border border-brand-borderLight/30 dark:border-brand-borderDark/30 text-2xs mt-4">
                  <p className="font-bold text-emerald-500">🏆 Suggested Practice Path:</p>
                  <p className="text-brand-textLightSecondary dark:text-brand-textDarkSecondary mt-0.5">Focus on mock Behavioral rounds using the STAR framework to explain past achievements.</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 6. HOW IT WORKS TIMELINE */}
      <section className="py-20 bg-slate-50/50 dark:bg-slate-900/10 border-t border-b border-brand-borderLight/30 dark:border-brand-borderDark/30 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-16 space-y-4">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
              How PrepNexx Works
            </h2>
            <p className="text-sm text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
              An easy, structured timeline to level up your interview performance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 relative">
            
            <div className="space-y-4 relative text-center">
              <div className="w-12 h-12 rounded-full bg-brand-primary/10 border border-brand-primary text-brand-primary flex items-center justify-center font-bold text-lg mx-auto">
                1
              </div>
              <h3 className="font-display font-bold text-base text-brand-textLightPrimary dark:text-brand-textDarkPrimary">Create Account</h3>
              <p className="text-2xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary max-w-[200px] mx-auto">Create an account to save your preparation progress.</p>
            </div>

            <div className="space-y-4 relative text-center">
              <div className="w-12 h-12 rounded-full bg-brand-primary/10 border border-brand-primary text-brand-primary flex items-center justify-center font-bold text-lg mx-auto">
                2
              </div>
              <h3 className="font-display font-bold text-base text-brand-textLightPrimary dark:text-brand-textDarkPrimary">Choose Track</h3>
              <p className="text-2xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary max-w-[200px] mx-auto">Select target roles (Frontend, Backend) or specific company modules.</p>
            </div>

            <div className="space-y-4 relative text-center">
              <div className="w-12 h-12 rounded-full bg-brand-primary/10 border border-brand-primary text-brand-primary flex items-center justify-center font-bold text-lg mx-auto">
                3
              </div>
              <h3 className="font-display font-bold text-base text-brand-textLightPrimary dark:text-brand-textDarkPrimary">Practice with AI</h3>
              <p className="text-2xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary max-w-[200px] mx-auto">Solve coding problems and practice with an AI interviewer.</p>
            </div>

            <div className="space-y-4 relative text-center">
              <div className="w-12 h-12 rounded-full bg-brand-primary/10 border border-brand-primary text-brand-primary flex items-center justify-center font-bold text-lg mx-auto">
                4
              </div>
              <h3 className="font-display font-bold text-base text-brand-textLightPrimary dark:text-brand-textDarkPrimary">Improve Performance</h3>
              <p className="text-2xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary max-w-[200px] mx-auto">Review detailed performance analysis, syntax optimization reports, and communication graphs.</p>
            </div>

            <div className="space-y-4 relative text-center">
              <div className="w-12 h-12 rounded-full bg-brand-primary/10 border border-brand-primary text-brand-primary flex items-center justify-center font-bold text-lg mx-auto">
                5
              </div>
              <h3 className="font-display font-bold text-base text-brand-textLightPrimary dark:text-brand-textDarkPrimary">Get Interview Ready</h3>
              <p className="text-2xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary max-w-[200px] mx-auto">Review your results and revisit the topics you want to improve.</p>
            </div>

          </div>
        </div>
      </section>

      {/* 9. FAQ ACCORDION */}
      <section id="faq" className="py-20 max-w-3xl mx-auto px-6">
        <h2 className="font-display font-extrabold text-3xl text-center mb-12 text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div 
              key={idx} 
              className="border-b border-brand-borderLight dark:border-brand-borderDark pb-4"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between text-left font-display font-bold text-sm sm:text-base py-3 text-brand-textLightPrimary dark:text-brand-textDarkPrimary"
              >
                <span>{faq.q}</span>
                {openFaq === idx ? <Minus size={16} /> : <Plus size={16} />}
              </button>
              {openFaq === idx && (
                <p className="text-xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary mt-2 leading-relaxed animate-fade-in">
                  {faq.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 10. FINAL CTA */}
      <section className="py-16 px-6 max-w-5xl mx-auto mb-20">
        <div className="bg-premium-gradient rounded-[32px] p-8 sm:p-12 text-center text-white relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/10 to-transparent -z-10"></div>
          
          <div className="max-w-xl mx-auto space-y-6">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl">Ready to Crack Your Dream Job?</h2>
            <p className="text-xs sm:text-sm text-purple-100 font-medium">
              Practice with mock interviews, coding problems, and the question bank.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4 pt-4">
              <Link 
                href={user ? "/dashboard" : "/signup"}
                className="w-full sm:w-auto px-8 py-3.5 bg-white text-brand-primary font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all text-sm"
              >
                {user ? "Go to Dashboard" : "Get Started Free"}
              </Link>
              <Link 
                href="/question-bank"
                className="w-full sm:w-auto px-8 py-3.5 bg-brand-secondary/30 hover:bg-brand-secondary/50 border border-white/20 text-white font-bold rounded-xl transition-colors text-sm"
              >
                Explore Question Bank
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 11. FOOTER */}
      <footer className="py-12 border-t border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-slate-950/20 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-premium-gradient flex items-center justify-center text-white font-bold text-lg">
                P
              </div>
              <span className="font-display font-bold text-lg tracking-tight text-brand-textLightPrimary dark:text-brand-textDarkPrimary">
                Prep<span className="text-brand-primary">Nexx</span>
              </span>
            </div>
            <p className="text-3xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary leading-relaxed">
              AI-Powered Interview Preparation Platform. Level up your placement prep with mock evaluations and smart question banks.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-extrabold text-brand-textLightPrimary dark:text-brand-textDarkPrimary mb-4">Platform</h4>
            <ul className="space-y-2 text-3xs font-semibold text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
              <li><Link href="/mock-interview">AI Mock Interview</Link></li>
              <li><Link href="/question-bank">Smart Question Bank</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-extrabold text-brand-textLightPrimary dark:text-brand-textDarkPrimary mb-4">Resources</h4>
            <ul className="space-y-2 text-3xs font-semibold text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
              <li><Link href="/learning-hub">Learning Hub</Link></li>
              <li><Link href="/company-prep">Company Placement Tracks</Link></li>
              <li><a href="#faq">Frequently Asked Questions</a></li>
            </ul>
          </div>

        </div>

        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-brand-borderLight dark:border-brand-borderDark text-center text-3xs text-brand-textLightSecondary dark:text-brand-textDarkSecondary">
          © {new Date().getFullYear()} PrepNexx. Handcrafted for software placement preparation.
        </div>
      </footer>

    </div>
  );
}
