'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Mail, Building2, Briefcase, Linkedin, MessageCircle, HelpCircle } from 'lucide-react';

interface VisitorFormProps {
  onSubmit: (data: VisitorFormData) => void;
  loading?: boolean;
  error?: string;
}

export interface VisitorFormData {
  name: string;
  email: string;
  company: string;
  designation: string;
  purpose: string;
  linkedin: string;
  message: string;
}

export const PURPOSE_OPTIONS: Array<{
  value: string;
  label: string;
  icon: React.ElementType;
}> = [
  { value: 'recruitment', label: 'Recruitment / Job opportunity', icon: Briefcase },
  { value: 'technical-evaluation', label: 'Technical evaluation', icon: HelpCircle },
  { value: 'engineering-collaboration', label: 'Engineering collaboration', icon: Mail },
  { value: 'freelance', label: 'Freelance / Contract opportunity', icon: Building2 },
  { value: 'general-networking', label: 'General networking', icon: Linkedin },
  { value: 'other', label: 'Other', icon: MessageCircle },
];

export function VisitorRegistrationForm({
  onSubmit,
  loading = false,
  error,
}: VisitorFormProps) {
  const [formData, setFormData] = React.useState<VisitorFormData>({
    name: '',
    email: '',
    company: '',
    designation: '',
    purpose: 'recruitment',
    linkedin: '',
    message: '',
  });
  const [selectedPurpose, setSelectedPurpose] = React.useState<string>('recruitment');

  const handleChange = (field: keyof VisitorFormData, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const isPurposeSelected = (value: string) =>
    selectedPurpose === value
      ? 'border-[#1a1a1a] bg-[#f5f5f5]'
      : 'border-border bg-background hover:border-[#1a1a1a]/50';

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-[#1a1a1a]">
            Full name <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="e.g. Jane Doe"
            className="w-full px-4 py-3 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring transition disabled:opacity-50"
            disabled={loading}
            required
            autoComplete="name"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-[#1a1a1a]">
            Professional email <span className="text-red-600">*</span>
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder="e.g. jane@company.com"
            className="w-full px-4 py-3 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring transition disabled:opacity-50"
            disabled={loading}
            required
            autoComplete="email"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-[#1a1a1a]">
            Company name <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            name="company"
            value={formData.company}
            onChange={(e) => handleChange('company', e.target.value)}
            placeholder="e.g. Acme Corp"
            className="w-full px-4 py-3 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring transition disabled:opacity-50"
            disabled={loading}
            required
            autoComplete="organization"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-[#1a1a1a]">
            Designation / Job title <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            name="designation"
            value={formData.designation}
            onChange={(e) => handleChange('designation', e.target.value)}
            placeholder="e.g. Engineering Manager"
            className="w-full px-4 py-3 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring transition disabled:opacity-50"
            disabled={loading}
            required
            autoComplete="organization-title"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-[#1a1a1a]">
            Purpose of visit <span className="text-red-600">*</span>
          </label>
          <div className="grid md:grid-cols-2 gap-3">
            {PURPOSE_OPTIONS.map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    setSelectedPurpose(option.value);
                    setFormData({ ...formData, purpose: option.value });
                  }}
                  className={`flex flex-col items-center gap-2 p-3 rounded-md border transition ${isPurposeSelected(option.value)}`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs font-medium text-center leading-tight">
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>
          <input type="hidden" name="purpose" value={selectedPurpose} />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-[#1a1a1a]">
            LinkedIn profile URL
          </label>
          <input
            type="url"
            name="linkedin"
            value={formData.linkedin}
            onChange={(e) => handleChange('linkedin', e.target.value)}
            placeholder="https://linkedin.com/in/..."
            className="w-full px-4 py-3 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring transition disabled:opacity-50"
            disabled={loading}
            autoComplete="url"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-[#1a1a1a]">
            Additional message
          </label>
          <textarea
            name="message"
            value={formData.message}
            onChange={(e) => handleChange('message', e.target.value)}
            rows={3}
            placeholder="Any additional context about your visit..."
            className="w-full px-4 py-3 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-ring transition disabled:opacity-50"
            disabled={loading}
          />
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-4 border border-red-100">
          <div className="flex">
            <HelpCircle className="w-4 h-4 text-red-600 mr-2" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      <div className="pt-4">
        <Button
          type="submit"
          variant="default"
          size="lg"
          className="w-full"
          disabled={loading}
        >
          {loading ? 'Sending verification code…' : 'Request Access'}
        </Button>
      </div>

      <div className="mt-4">
        <HelpCircle className="w-4 h-4 text-[#1a1a1a]/50 mr-2" />
        <p className="text-sm text-[#1a1a1a]/60">
          Your information is used solely to verify your identity for video access.
          We do not share your data with third parties. Read our{' '}
          <a href="#" className="text-[#1a1a1a] underline hover:text-[#1a1a1a]/80">
            privacy notice
          </a>.
        </p>
      </div>
    </form>
  );
}
