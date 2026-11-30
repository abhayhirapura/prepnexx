'use client';

import { apiFetch } from '@/utils/api';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { User, Github, Linkedin, Globe, Save, Award, CheckCircle2 } from 'lucide-react';

export default function ProfilePage() {
  const { user, role, updateLocalUser, getToken } = useAuth();
  
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [skills, setSkills] = useState(user?.skills?.join(', ') || '');
  const [github, setGithub] = useState(user?.github || '');
  const [linkedin, setLinkedin] = useState(user?.linkedin || '');
  const [portfolio, setPortfolio] = useState(user?.portfolio || '');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setSuccess(false);

      const parsedSkills = skills.split(',').map(s => s.trim()).filter(s => s.length > 0);


      const res = await apiFetch('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name,
          bio,
          skills: parsedSkills,
          github,
          linkedin,
          portfolio
        })
      }, getToken);

      if (!res.ok) throw new Error('Offline save');
      const data = await res.json();
      updateLocalUser(data.user);
      setSuccess(true);
    } catch (err) {
      console.warn('Backend offline. Saving changes locally.');
      const mockUpdatedUser = {
        ...user,
        name,
        bio,
        skills: skills.split(',').map(s => s.trim()).filter(s => s.length > 0),
        github,
        linkedin,
        portfolio
      };
      updateLocalUser(mockUpdatedUser);
      setSuccess(true);
    } finally {
      setSaving(false);
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-brand-bgDark p-6 md:p-10 space-y-8 font-sans">
      
      {/* Header */}
      <div>
        <h1 className="font-display font-extrabold text-2xl md:text-3xl text-brand-textLightPrimary dark:text-brand-textDarkPrimary flex items-center space-x-2">
          <span>User Profile Settings</span>
        </h1>
        <p className="text-xs sm:text-sm text-brand-textLightSecondary dark:text-brand-textDarkSecondary font-medium">
          Manage your placement credentials, technical skills, and portfolio connections.
        </p>
      </div>

      <div className="max-w-3xl mx-auto bg-white dark:bg-brand-cardDark p-6 md:p-8 rounded-premium border border-brand-borderLight dark:border-brand-borderDark shadow-soft-glow space-y-6">
        
        {success && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 flex items-center space-x-2 text-xs font-bold">
            <CheckCircle2 size={16} />
            <span>Profile settings updated successfully!</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-6">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Full Name */}
            <div className="space-y-2">
              <label className="text-2xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
              />
            </div>

            {/* Email (Read Only) */}
            <div className="space-y-2">
              <label className="text-2xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Email Address</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-2.5 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-100 dark:bg-slate-900/50 text-xs font-semibold text-brand-textLightSecondary focus:outline-none cursor-not-allowed"
              />
            </div>

          </div>

          {/* Professional Bio */}
          <div className="space-y-2">
            <label className="text-2xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Professional Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell companies about your engineering background, experiences, and technical interests..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary leading-relaxed"
            />
          </div>

          {/* Technical Skills */}
          <div className="space-y-2">
            <label className="text-2xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Technical Skills (Comma Separated)</label>
            <input
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="e.g. React, Node.js, Python, C++, SQL"
              className="w-full px-4 py-2.5 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
            />
          </div>

          {/* Social Links */}
          <div className="space-y-4 pt-2 border-t border-brand-borderLight/30 dark:border-brand-borderDark/30">
            <h4 className="text-2xs font-extrabold uppercase tracking-wider text-brand-textLightSecondary">Portfolio & Professional Links</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* GitHub */}
              <div className="relative">
                <Github className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-textLightSecondary" size={14} />
                <input
                  type="url"
                  placeholder="GitHub URL"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
                />
              </div>

              {/* LinkedIn */}
              <div className="relative">
                <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-textLightSecondary" size={14} />
                <input
                  type="url"
                  placeholder="LinkedIn URL"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
                />
              </div>

              {/* Portfolio website */}
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-textLightSecondary" size={14} />
                <input
                  type="url"
                  placeholder="Portfolio Website"
                  value={portfolio}
                  onChange={(e) => setPortfolio(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-brand-borderLight dark:border-brand-borderDark bg-slate-50 dark:bg-brand-bgDark text-xs font-semibold focus:outline-none focus:border-brand-primary"
                />
              </div>

            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 bg-brand-primary hover:bg-brand-primary/95 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-2 transition-all shadow-soft-glow disabled:opacity-50"
          >
            <Save size={14} />
            <span>{saving ? "Saving Changes..." : "Save Settings"}</span>
          </button>

        </form>

      </div>

    </div>
  );
}
