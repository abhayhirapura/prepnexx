'use client';

import React, { useState, useEffect } from 'react';
import { 
  FileEdit, Download, Sparkles, Plus, Trash2, 
  Save, Layout, Globe, Github, Linkedin, Mail, Phone, MapPin, Check
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/utils/api';

const TEMPLATES = [
  { id: 'minimal', name: 'Minimal Professional' },
  { id: 'modern-single', name: 'Modern Single Column' },
  { id: 'swe-fresher', name: 'Software Engineer Fresher' },
  { id: 'experienced-swe', name: 'Experienced Engineer' },
  { id: 'full-stack', name: 'Full Stack Developer' }
];

export default function ResumeBuilderPage() {
  const { user, getToken } = useAuth();
  
  const [template, setTemplate] = useState('minimal');
  const [resumeId, setResumeId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Resume Form Data
  const [personalInfo, setPersonalInfo] = useState({
    fullName: user?.name || 'Alex Morgan',
    email: user?.email || 'alex.morgan@example.com',
    phone: '+1 (555) 234-5678',
    location: 'San Francisco, CA',
    targetRole: 'Full Stack Software Engineer',
    linkedin: 'linkedin.com/in/alexmorgan',
    github: 'github.com/alexmorgan',
    portfolio: 'alexmorgan.dev'
  });

  const [summary, setSummary] = useState(
    'Software Engineer with a solid foundation in building scalable React and Node.js web applications. Passionate about algorithms, robust API design, and cloud performance optimization.'
  );

  const [skills, setSkills] = useState({
    languages: 'JavaScript, TypeScript, Python, Java, SQL',
    frameworks: 'React, Next.js, Node.js, Express, Tailwind CSS',
    databases: 'MongoDB, PostgreSQL, Redis',
    tools: 'Docker, Git, AWS (S3, EC2), Jest, Postman'
  });

  const [experience, setExperience] = useState([
    {
      company: 'Tech Innovations Corp',
      position: 'Software Engineer Intern',
      startDate: 'Jun 2023',
      endDate: 'Aug 2023',
      location: 'Remote',
      bullets: [
        'Engineered responsive web modules using Next.js and Tailwind CSS, reducing bundle load time by 18%.',
        'Implemented MongoDB indexing and cached query pipelines, decreasing API latency by 25% across core endpoints.'
      ]
    }
  ]);

  const [projects, setProjects] = useState([
    {
      title: 'Distributed Real-Time Code Room',
      role: 'Lead Developer',
      techStack: 'React, Node.js, Socket.IO, Monaco Editor',
      githubUrl: 'https://github.com/alexmorgan/code-room',
      liveUrl: 'https://coderoom.dev',
      bullets: [
        'Architected collaborative code editing session supporting 50+ concurrent users with real-time delta synchronization.',
        'Integrated containerized code runner sandbox delivering secure multi-language execution in under 2 seconds.'
      ]
    }
  ]);

  const [education, setEducation] = useState([
    {
      institution: 'University of Technology',
      degree: 'Bachelor of Technology in Computer Science',
      startDate: '2020',
      endDate: '2024',
      gpa: '3.8/4.0',
      location: 'Austin, TX'
    }
  ]);

  const [customSections, setCustomSections] = useState([]);

  // Auto-fill from user context if available
  useEffect(() => {
    if (user?.name) {
      setPersonalInfo(prev => ({
        ...prev,
        fullName: prev.fullName === 'Alex Morgan' ? user.name : prev.fullName,
        email: prev.email === 'alex.morgan@example.com' ? user.email : prev.email
      }));
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        id: resumeId,
        template,
        personalInfo,
        summary,
        skills: {
          languages: skills.languages.split(',').map(s => s.trim()).filter(Boolean),
          frameworks: skills.frameworks.split(',').map(s => s.trim()).filter(Boolean),
          databases: skills.databases.split(',').map(s => s.trim()).filter(Boolean),
          tools: skills.tools.split(',').map(s => s.trim()).filter(Boolean)
        },
        education,
        experience,
        projects,
        customSections
      };

      const res = await apiFetch('/api/resume-builder/save', {
        method: 'POST',
        body: JSON.stringify(payload)
      }, getToken);

      const data = await res.json();
      if (data.success && data.resume) {
        setResumeId(data.resume._id);
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch (e) {
      console.error('Save resume error:', e);
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Dynamic Handlers
  const addExperience = () => {
    setExperience([...experience, {
      company: 'New Company',
      position: 'Role Title',
      startDate: '2023',
      endDate: 'Present',
      location: 'City, Country',
      bullets: ['Describe your core achievements with metrics and impact.']
    }]);
  };

  const addProject = () => {
    setProjects([...projects, {
      title: 'New Technical Project',
      role: 'Creator',
      techStack: 'React, Node.js',
      githubUrl: '',
      liveUrl: '',
      bullets: ['Developed full-stack architecture solving a clear engineering problem.']
    }]);
  };

  const addCustomSection = () => {
    setCustomSections([...customSections, {
      heading: 'Leadership & Extracurriculars',
      content: 'Led university coding club organizing competitive algorithmic hackathons.'
    }]);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
            <FileEdit className="w-8 h-8 text-brand-primary" />
            ATS-Friendly Resume Builder
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Build clean, parser-optimized resumes with selectable text, custom sections, and standard typography.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-bold hover:bg-gray-50 text-gray-800 dark:text-gray-200 shadow-sm transition"
          >
            {savedSuccess ? <Check size={16} className="text-emerald-500" /> : <Save size={16} />}
            <span>{savedSuccess ? 'Saved to Cloud' : saving ? 'Saving...' : 'Save Draft'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary/95 text-white text-xs font-bold shadow-md transition"
          >
            <Download size={16} />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Template Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mr-2">
          <Layout size={14} /> Template:
        </span>
        {TEMPLATES.map(t => (
          <button
            key={t.id}
            onClick={() => setTemplate(t.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
              template === t.id
                ? 'bg-brand-primary text-white shadow-sm'
                : 'border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50'
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Editor Form (Left Column) */}
        <div className="lg:col-span-5 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm space-y-6 max-h-[85vh] overflow-y-auto">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b pb-2 dark:border-gray-700">
            Edit Resume Details
          </h2>

          {/* Personal Information */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-primary">1. Personal Information</h3>
            <div>
              <label className="text-[11px] font-bold text-gray-600 dark:text-gray-400">Full Name</label>
              <input
                type="text"
                value={personalInfo.fullName}
                onChange={e => setPersonalInfo({ ...personalInfo, fullName: e.target.value })}
                className="w-full text-xs p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900 text-gray-900 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-bold text-gray-600 dark:text-gray-400">Email</label>
                <input
                  type="email"
                  value={personalInfo.email}
                  onChange={e => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-gray-600 dark:text-gray-400">Phone</label>
                <input
                  type="text"
                  value={personalInfo.phone}
                  onChange={e => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-bold text-gray-600 dark:text-gray-400">Location</label>
                <input
                  type="text"
                  value={personalInfo.location}
                  onChange={e => setPersonalInfo({ ...personalInfo, location: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-gray-600 dark:text-gray-400">Target Role</label>
                <input
                  type="text"
                  value={personalInfo.targetRole}
                  onChange={e => setPersonalInfo({ ...personalInfo, targetRole: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="LinkedIn URL"
                value={personalInfo.linkedin}
                onChange={e => setPersonalInfo({ ...personalInfo, linkedin: e.target.value })}
                className="text-xs p-2 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900"
              />
              <input
                type="text"
                placeholder="GitHub URL"
                value={personalInfo.github}
                onChange={e => setPersonalInfo({ ...personalInfo, github: e.target.value })}
                className="text-xs p-2 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900"
              />
              <input
                type="text"
                placeholder="Portfolio"
                value={personalInfo.portfolio}
                onChange={e => setPersonalInfo({ ...personalInfo, portfolio: e.target.value })}
                className="text-xs p-2 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900"
              />
            </div>
          </div>

          {/* Professional Summary */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-primary">2. Professional Summary</h3>
            <textarea
              rows={3}
              value={summary}
              onChange={e => setSummary(e.target.value)}
              className="w-full text-xs p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900 text-gray-900 dark:text-white leading-relaxed"
            />
          </div>

          {/* Technical Skills */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-primary">3. Technical Skills</h3>
            <div>
              <label className="text-[11px] font-bold text-gray-600 dark:text-gray-400">Languages</label>
              <input
                type="text"
                value={skills.languages}
                onChange={e => setSkills({ ...skills, languages: e.target.value })}
                className="w-full text-xs p-2 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-gray-600 dark:text-gray-400">Frameworks / Libraries</label>
              <input
                type="text"
                value={skills.frameworks}
                onChange={e => setSkills({ ...skills, frameworks: e.target.value })}
                className="w-full text-xs p-2 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-gray-600 dark:text-gray-400">Databases</label>
              <input
                type="text"
                value={skills.databases}
                onChange={e => setSkills({ ...skills, databases: e.target.value })}
                className="w-full text-xs p-2 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-gray-600 dark:text-gray-400">Developer Tools</label>
              <input
                type="text"
                value={skills.tools}
                onChange={e => setSkills({ ...skills, tools: e.target.value })}
                className="w-full text-xs p-2 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-900"
              />
            </div>
          </div>

          {/* Work Experience */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-brand-primary">4. Work Experience</h3>
              <button
                onClick={addExperience}
                className="text-[11px] font-bold text-brand-primary hover:underline flex items-center gap-1"
              >
                <Plus size={12} /> Add Role
              </button>
            </div>
            {experience.map((exp, idx) => (
              <div key={idx} className="p-3 border rounded-lg border-gray-200 dark:border-gray-700 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Company"
                    value={exp.company}
                    onChange={e => {
                      const updated = [...experience];
                      updated[idx].company = e.target.value;
                      setExperience(updated);
                    }}
                    className="text-xs p-1.5 border rounded dark:bg-gray-900"
                  />
                  <input
                    type="text"
                    placeholder="Position"
                    value={exp.position}
                    onChange={e => {
                      const updated = [...experience];
                      updated[idx].position = e.target.value;
                      setExperience(updated);
                    }}
                    className="text-xs p-1.5 border rounded dark:bg-gray-900"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Start Date"
                    value={exp.startDate}
                    onChange={e => {
                      const updated = [...experience];
                      updated[idx].startDate = e.target.value;
                      setExperience(updated);
                    }}
                    className="text-xs p-1.5 border rounded dark:bg-gray-900"
                  />
                  <input
                    type="text"
                    placeholder="End Date"
                    value={exp.endDate}
                    onChange={e => {
                      const updated = [...experience];
                      updated[idx].endDate = e.target.value;
                      setExperience(updated);
                    }}
                    className="text-xs p-1.5 border rounded dark:bg-gray-900"
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    value={exp.location}
                    onChange={e => {
                      const updated = [...experience];
                      updated[idx].location = e.target.value;
                      setExperience(updated);
                    }}
                    className="text-xs p-1.5 border rounded dark:bg-gray-900"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Technical Projects */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-brand-primary">5. Projects</h3>
              <button
                onClick={addProject}
                className="text-[11px] font-bold text-brand-primary hover:underline flex items-center gap-1"
              >
                <Plus size={12} /> Add Project
              </button>
            </div>
            {projects.map((proj, idx) => (
              <div key={idx} className="p-3 border rounded-lg border-gray-200 dark:border-gray-700 space-y-2">
                <input
                  type="text"
                  placeholder="Project Title"
                  value={proj.title}
                  onChange={e => {
                    const updated = [...projects];
                    updated[idx].title = e.target.value;
                    setProjects(updated);
                  }}
                  className="w-full text-xs p-1.5 border rounded dark:bg-gray-900"
                />
                <input
                  type="text"
                  placeholder="Tech Stack (e.g. React, Node.js, MongoDB)"
                  value={proj.techStack}
                  onChange={e => {
                    const updated = [...projects];
                    updated[idx].techStack = e.target.value;
                    setProjects(updated);
                  }}
                  className="w-full text-xs p-1.5 border rounded dark:bg-gray-900"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="GitHub URL"
                    value={proj.githubUrl}
                    onChange={e => {
                      const updated = [...projects];
                      updated[idx].githubUrl = e.target.value;
                      setProjects(updated);
                    }}
                    className="text-xs p-1.5 border rounded dark:bg-gray-900"
                  />
                  <input
                    type="text"
                    placeholder="Live URL"
                    value={proj.liveUrl}
                    onChange={e => {
                      const updated = [...projects];
                      updated[idx].liveUrl = e.target.value;
                      setProjects(updated);
                    }}
                    className="text-xs p-1.5 border rounded dark:bg-gray-900"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Custom Sections */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-brand-primary">6. Custom Sections</h3>
              <button
                onClick={addCustomSection}
                className="text-[11px] font-bold text-brand-primary hover:underline flex items-center gap-1"
              >
                <Plus size={12} /> Add Section
              </button>
            </div>
            {customSections.map((sec, idx) => (
              <div key={idx} className="p-3 border rounded-lg border-gray-200 dark:border-gray-700 space-y-2">
                <input
                  type="text"
                  placeholder="Heading (e.g. Hackathons, Publications)"
                  value={sec.heading}
                  onChange={e => {
                    const updated = [...customSections];
                    updated[idx].heading = e.target.value;
                    setCustomSections(updated);
                  }}
                  className="w-full text-xs p-1.5 border rounded dark:bg-gray-900 font-bold"
                />
                <textarea
                  rows={2}
                  placeholder="Content details"
                  value={sec.content}
                  onChange={e => {
                    const updated = [...customSections];
                    updated[idx].content = e.target.value;
                    setCustomSections(updated);
                  }}
                  className="w-full text-xs p-1.5 border rounded dark:bg-gray-900"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Live ATS Resume Preview (Right Column - Printable Page) */}
        <div className="lg:col-span-7 bg-white text-gray-900 p-8 sm:p-12 rounded-xl shadow-lg border border-gray-200 font-sans min-h-[1050px] space-y-6 printable-resume select-text">
          {/* Header */}
          <div className="text-center border-b-2 border-gray-800 pb-3 space-y-1">
            <h1 className="text-2xl font-black uppercase tracking-tight text-gray-900">
              {personalInfo.fullName}
            </h1>
            <p className="text-xs font-semibold text-gray-700">{personalInfo.targetRole}</p>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-gray-600 pt-1">
              {personalInfo.email && <span>{personalInfo.email}</span>}
              {personalInfo.phone && <span>• {personalInfo.phone}</span>}
              {personalInfo.location && <span>• {personalInfo.location}</span>}
              {personalInfo.linkedin && <span>• {personalInfo.linkedin}</span>}
              {personalInfo.github && <span>• {personalInfo.github}</span>}
              {personalInfo.portfolio && <span>• {personalInfo.portfolio}</span>}
            </div>
          </div>

          {/* Professional Summary */}
          {summary && (
            <div className="space-y-1.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-0.5">
                Professional Summary
              </h2>
              <p className="text-xs text-gray-700 leading-relaxed text-justify">{summary}</p>
            </div>
          )}

          {/* Technical Skills */}
          <div className="space-y-1.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-0.5">
              Technical Proficiencies
            </h2>
            <div className="text-xs text-gray-700 space-y-1">
              {skills.languages && (
                <div><span className="font-bold">Languages:</span> {skills.languages}</div>
              )}
              {skills.frameworks && (
                <div><span className="font-bold">Frameworks & Libraries:</span> {skills.frameworks}</div>
              )}
              {skills.databases && (
                <div><span className="font-bold">Databases:</span> {skills.databases}</div>
              )}
              {skills.tools && (
                <div><span className="font-bold">Developer Tools:</span> {skills.tools}</div>
              )}
            </div>
          </div>

          {/* Work Experience */}
          {experience.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-0.5">
                Work Experience
              </h2>
              <div className="space-y-3">
                {experience.map((exp, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="font-bold text-gray-900">{exp.position} — <span className="font-semibold text-gray-700">{exp.company}</span></span>
                      <span className="text-[11px] text-gray-600">{exp.startDate} – {exp.endDate} | {exp.location}</span>
                    </div>
                    <ul className="list-disc pl-4 text-xs text-gray-700 space-y-0.5">
                      {exp.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="leading-snug">{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-0.5">
                Technical Projects
              </h2>
              <div className="space-y-3">
                {projects.map((proj, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="font-bold text-gray-900">{proj.title}</span>
                      <span className="text-[11px] text-gray-500 font-mono">{proj.techStack}</span>
                    </div>
                    <ul className="list-disc pl-4 text-xs text-gray-700 space-y-0.5">
                      {proj.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="leading-snug">{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div className="space-y-1.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-0.5">
                Education
              </h2>
              <div className="space-y-2">
                {education.map((edu, i) => (
                  <div key={i} className="flex justify-between items-baseline text-xs">
                    <div>
                      <span className="font-bold text-gray-900">{edu.degree}</span>
                      <p className="text-[11px] text-gray-700">{edu.institution} — GPA: {edu.gpa}</p>
                    </div>
                    <span className="text-[11px] text-gray-600">{edu.startDate} – {edu.endDate} | {edu.location}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Custom Sections */}
          {customSections.map((sec, idx) => (
            <div key={idx} className="space-y-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-0.5">
                {sec.heading}
              </h2>
              <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-wrap">{sec.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
