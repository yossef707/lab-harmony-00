import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { Heart, Mail, Phone, MessageCircle, Code, Sparkles, FlaskConical, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function About() {
  const { t, language } = useTheme();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      {/* Decorative Elements */}
      <div className="absolute -top-20 -right-20 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent shadow-xl mb-6">
            <FlaskConical className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-2">
            {t('Lab Harmony', 'لاب هارموني')}
          </h1>
          <p className="text-muted-foreground text-lg">
            {t('Laboratory Management System', 'نظام إدارة المختبرات')}
          </p>
        </div>

        {/* Creator Card */}
        <div className="bg-card/80 backdrop-blur-sm rounded-3xl border border-border shadow-2xl p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Avatar */}
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary via-accent to-primary p-1">
                <div className="w-full h-full rounded-full bg-card flex items-center justify-center">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                    <Code className="w-12 h-12 text-primary" />
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-success flex items-center justify-center shadow-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-start">
              <h2 className="text-2xl font-bold text-foreground mb-2">
                {t('Created and Designed by', 'تم الإنشاء والتصميم بواسطة')}
              </h2>
              <h3 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-4">
                Dr. Yousif Badreldin Yousif
              </h3>
              <p className="text-muted-foreground mb-6">
                {t(
                  'A comprehensive laboratory management solution designed to streamline workflows, manage patient data, and generate professional reports.',
                  'حل شامل لإدارة المختبرات مصمم لتبسيط سير العمل وإدارة بيانات المرضى وإنشاء تقارير احترافية.'
                )}
              </p>

              {/* Contact Buttons */}
              <div className="flex flex-wrap justify-center md:justify-start gap-4">
                {/* WhatsApp */}
                <a
                  href="https://wa.me/249112344033"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 px-6 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-medium transition-all shadow-lg hover:shadow-xl hover:scale-105"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>WhatsApp</span>
                  <span className="text-sm opacity-80">0112344033</span>
                </a>

                {/* Email */}
                <a
                  href="mailto:yossef707@gmail.com"
                  className="inline-flex items-center gap-3 px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-medium transition-all shadow-lg hover:shadow-xl hover:scale-105"
                >
                  <Mail className="w-5 h-5" />
                  <span>{t('Email', 'البريد الإلكتروني')}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* WhatsApp Card */}
          <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-border p-6 hover:shadow-xl transition-all group">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-green-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <MessageCircle className="w-7 h-7 text-green-500" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-1">WhatsApp</h4>
                <a href="https://wa.me/249112344033" target="_blank" rel="noopener noreferrer" className="text-2xl font-bold text-green-600 hover:text-green-700 transition-colors">
                  0112344033
                </a>
              </div>
            </div>
          </div>

          {/* Email Card */}
          <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-border p-6 hover:shadow-xl transition-all group">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Mail className="w-7 h-7 text-primary" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-1">{t('Email', 'البريد الإلكتروني')}</h4>
                <a href="mailto:yossef707@gmail.com" className="text-xl font-bold text-primary hover:text-primary/80 transition-colors">
                  yossef707@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* App Info */}
        <div className="bg-card/60 backdrop-blur-sm rounded-2xl border border-border p-6 mb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="w-12 h-12 mx-auto rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                <FlaskConical className="w-6 h-6 text-primary" />
              </div>
              <p className="text-2xl font-bold text-foreground">Lab</p>
              <p className="text-sm text-muted-foreground">{t('Management', 'إدارة')}</p>
            </div>
            <div>
              <div className="w-12 h-12 mx-auto rounded-xl bg-accent/10 flex items-center justify-center mb-3">
                <Shield className="w-6 h-6 text-accent" />
              </div>
              <p className="text-2xl font-bold text-foreground">Secure</p>
              <p className="text-sm text-muted-foreground">{t('Data Protection', 'حماية البيانات')}</p>
            </div>
            <div>
              <div className="w-12 h-12 mx-auto rounded-xl bg-success/10 flex items-center justify-center mb-3">
                <Heart className="w-6 h-6 text-success" />
              </div>
              <p className="text-2xl font-bold text-foreground">Made</p>
              <p className="text-sm text-muted-foreground">{t('With Love', 'بحب')}</p>
            </div>
            <div>
              <div className="w-12 h-12 mx-auto rounded-xl bg-warning/10 flex items-center justify-center mb-3">
                <Sparkles className="w-6 h-6 text-warning" />
              </div>
              <p className="text-2xl font-bold text-foreground">Modern</p>
              <p className="text-sm text-muted-foreground">{t('Design', 'تصميم')}</p>
            </div>
          </div>
        </div>

        {/* Version Info */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            {t('Version', 'الإصدار')} 2.0.0
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            © {new Date().getFullYear()} Lab Harmony. {t('All rights reserved.', 'جميع الحقوق محفوظة.')}
          </p>
        </div>
      </div>
    </div>
  );
}