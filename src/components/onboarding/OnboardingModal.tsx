'use client';

import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/components/LanguageProvider';
import {
  AlertCircle,
  Upload,
  CheckCircle2,
  User,
  FileText,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Loader2,
  X,
} from 'lucide-react';

type OnboardingStep = 'username' | 'avatar' | 'cv' | 'complete';

interface OnboardingModalProps {
  isOpen: boolean;
  currentUsername: string;
  onComplete: (username: string, cvUrl?: string, gender?: string, avatarUrl?: string) => Promise<void>;
}

export function OnboardingModal({
  isOpen,
  currentUsername,
  onComplete,
}: OnboardingModalProps) {
  const { t } = useLanguage();
  const [step, setStep] = useState<OnboardingStep>('username');
  const [username, setUsername] = useState(currentUsername);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvUrl, setCvUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [dragOver, setDragOver] = useState(false);
  
  // New states for Avatar & CV Parsing
  const [gender, setGender] = useState<'male' | 'female' | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [parsedProfile, setParsedProfile] = useState<any>(null);
  const [cvError, setCvError] = useState(false);

  const stepIndex = step === 'username' ? 0 : step === 'avatar' ? 1 : step === 'cv' ? 2 : 3;

  const handleUsernameSubmit = async () => {
    if (!username.trim()) {
      setError(t('onboarding.errors.usernameRequired') || 'Kullanıcı adı gerekli');
      return;
    }
    if (username.length < 3) {
      setError(t('onboarding.errors.usernameTooShort') || 'Kullanıcı adı en az 3 karakter olmalı');
      return;
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
      setError(t('onboarding.errors.usernameInvalid') || 'Sadece harf, rakam, tire ve alt çizgi');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/check-username', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      });
      if (!response.ok) {
        setError(t('onboarding.errors.usernameTaken') || 'Bu kullanıcı adı alınmış');
        setLoading(false);
        return;
      }
      setStep('avatar');
      setError('');
    } catch {
      setError(t('onboarding.errors.checkFailed') || 'Kontrol başarısız');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarSubmit = () => {
    if (!gender || !avatarUrl) {
      setError('Lütfen bir cinsiyet ve avatar seçin.');
      return;
    }
    setStep('cv');
    setError('');
  };

  const handleCVUpload = async () => {
    if (!cvFile) {
      if (!cvError) {
        setError('Lütfen CV dosyanızı yükleyin. Profilinizi oluşturmak için bu adım zorunludur.');
        return;
      } else {
        // Allow skipping if there was an error parsing previously
        setStep('complete');
        return;
      }
    }
    setLoading(true);
    setError('');
    setCvError(false);
    try {
      const formData = new FormData();
      formData.append('file', cvFile);

      // 1. First upload and parse the CV
      const parseResponse = await fetch('/api/user/profile/parse-cv', { 
        method: 'POST', 
        body: formData 
      });
      
      if (!parseResponse.ok) {
        const err = await parseResponse.json();
        throw new Error(err.error || 'CV parse failed');
      }
      
      const parseData = await parseResponse.json();
      
      // 2. Then save the parsed profile data
      if (parseData.profileData) {
        const saveResponse = await fetch('/api/user/profile/parse-cv', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(parseData.profileData)
        });
        
        if (!saveResponse.ok) {
          console.warn('Failed to save parsed profile data during onboarding');
        }
        setParsedProfile(parseData.profileData);
      }

      setCvUrl('/profile'); // We don't need the physical URL as much as the data, but we pass something to onComplete
      // Instead of going to complete immediately, wait for user to review the data
    } catch (err: any) {
      console.error(err);
      setError(err.message || t('onboarding.errors.uploadFailed') || 'CV yükleme başarısız. Lütfen tekrar deneyin veya atlayın.');
      setCvError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleProceedToComplete = () => {
    setStep('complete');
  };

  const handleComplete = async () => {
    setLoading(true);
    setError('');
    try {
      await onComplete(username, cvUrl, gender || undefined, avatarUrl);
    } catch {
      setError(t('onboarding.errors.completeFailed') || 'Tamamlama başarısız');
      setLoading(false);
    }
  };

  const handleCVFileChange = (file: File | null | undefined) => {
    if (!file) return;
    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'text/markdown'
    ];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(txt|md|pdf|doc|docx)$/i)) {
      setError(t('onboarding.errors.invalidFileType') || 'PDF, Word veya TXT belgesi yükleyin');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError(t('onboarding.errors.fileTooLarge') || 'Dosya 10MB\'den küçük olmalı');
      return;
    }
    setCvFile(file);
    setError('');
  };

  return (
    <Dialog open={isOpen}>
      <DialogContent
        className="sm:max-w-[520px] p-0 overflow-hidden bg-white dark:bg-[#0f0f0f] border-zinc-200 dark:border-zinc-800 sm:rounded-[32px] shadow-2xl"
        showCloseButton={false}
      >
        {/* Header gradient bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500" />

        <div className="px-8 pt-7 pb-8">
          {/* Step indicators */}
          <div className="flex items-center gap-2 mb-7">
            {['username', 'avatar', 'cv', 'complete'].map((s, i) => (
              <div
                key={s}
                className={`h-1 rounded-full transition-all duration-500 ${
                  i <= stepIndex
                    ? 'bg-amber-500 flex-[2]'
                    : 'bg-zinc-200 dark:bg-zinc-800 flex-1'
                }`}
              />
            ))}
          </div>

          {/* ─── STEP 1: USERNAME ─── */}
          {step === 'username' && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-amber-50 dark:bg-amber-500/10 rounded-2xl shrink-0">
                  <User className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-zinc-900 dark:text-white leading-tight">
                    {t('onboarding.title.username') || 'Profilinizi Oluşturun'}
                  </h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                    Bu sizin <strong>kalıcı</strong> kullanıcı adınızdır ve sonradan <strong>değiştirilemez</strong>. Bir nickname (takma ad) değil, profil URL'niz için kullanılacaktır.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {t('onboarding.labels.username') || 'Kullanıcı Adı'}
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 font-medium text-sm select-none">@</span>
                  <Input
                    id="username"
                    placeholder={t('onboarding.placeholders.username') || 'kullanici_adi'}
                    value={username}
                    onChange={(e) => { setUsername(e.target.value); setError(''); }}
                    disabled={loading}
                    className="h-12 pl-8 rounded-xl bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 font-medium focus-visible:ring-amber-500/30 focus-visible:border-amber-500"
                    onKeyDown={(e) => e.key === 'Enter' && handleUsernameSubmit()}
                  />
                </div>
                <p className="text-xs text-zinc-400">
                  {t('onboarding.help.username') || 'Harf, rakam, tire ve alt çizgi kullanılabilir'}
                </p>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/50 p-3">
                  <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              <Button
                onClick={handleUsernameSubmit}
                disabled={loading || !username.trim()}
                className="w-full h-12 rounded-full bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-100 text-white font-bold text-sm transition-all"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    {t('onboarding.buttons.next') || 'Devam Et'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          )}

          {/* ─── STEP 1.5: AVATAR SELECTION ─── */}
          {step === 'avatar' && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl shrink-0">
                  <User className="w-6 h-6 text-indigo-500" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-zinc-900 dark:text-white leading-tight">
                    Avatarınızı Seçin
                  </h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                    Cinsiyetinizi ve sizi en iyi yansıtan avatarı belirleyin.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Cinsiyetiniz
                </label>
                <div className="flex gap-4">
                  <button
                    onClick={() => { setGender('male'); setAvatarUrl(''); setError(''); }}
                    className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all ${gender === 'male' ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-bold' : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-indigo-300'}`}
                  >
                    Erkek
                  </button>
                  <button
                    onClick={() => { setGender('female'); setAvatarUrl(''); setError(''); }}
                    className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all ${gender === 'female' ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-bold' : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-indigo-300'}`}
                  >
                    Kız
                  </button>
                </div>
              </div>

              {gender && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Avatarınız
                  </label>
                  <div className="grid grid-cols-5 gap-3">
                    {[1, 2, 3, 4, 5].map((num) => {
                      const url = `/avatars/${gender}-${num}.svg`;
                      return (
                        <button
                          key={num}
                          onClick={() => { setAvatarUrl(url); setError(''); }}
                          className={`aspect-square rounded-2xl overflow-hidden border-4 transition-all ${avatarUrl === url ? 'border-amber-500 scale-105 shadow-lg' : 'border-transparent hover:scale-105 hover:shadow bg-zinc-100 dark:bg-zinc-800'}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={url} alt={`Avatar ${num}`} className="w-full h-full object-cover" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {error && (
                <div className="flex items-start gap-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/50 p-3">
                  <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep('username')}
                  className="h-12 px-5 rounded-full border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                >
                  <ArrowLeft className="w-4 h-4 mr-1.5" />
                  Geri
                </Button>
                <Button
                  onClick={handleAvatarSubmit}
                  disabled={!gender || !avatarUrl}
                  className="flex-1 h-12 rounded-full bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-100 text-white font-bold text-sm transition-all"
                >
                  {t('onboarding.buttons.next') || 'Devam Et'}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* ─── STEP 2: CV UPLOAD ─── */}
          {step === 'cv' && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-500/10 rounded-2xl shrink-0">
                  <FileText className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-zinc-900 dark:text-white leading-tight">
                    {t('onboarding.title.cv') || 'CV\'nizi Yükleyin'}
                  </h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                    {t('onboarding.description.cv') || 'CV\'nizi yükleyerek profilinizi otomatik doldurun'}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {t('onboarding.labels.cvFile') || 'CV Dosyası'}
                  <span className="ml-2 normal-case font-normal text-red-500">* Zorunlu</span>
                </label>

                <label
                  className={`flex flex-col items-center justify-center w-full h-36 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 ${
                    dragOver
                      ? 'border-amber-400 bg-amber-50 dark:bg-amber-500/10'
                      : cvFile
                      ? 'border-green-400 bg-green-50 dark:bg-green-900/20'
                      : 'border-zinc-200 dark:border-zinc-800 hover:border-amber-400/60 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                  }`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    handleCVFileChange(e.dataTransfer.files?.[0]);
                  }}
                >
                  {cvFile ? (
                    <div className="flex flex-col items-center gap-2">
                      <CheckCircle2 className="w-8 h-8 text-green-500" />
                      <p className="text-sm font-semibold text-green-700 dark:text-green-300">{cvFile.name}</p>
                      <p className="text-xs text-green-500">{(cvFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="w-8 h-8 text-zinc-400" />
                      <p className="text-sm font-semibold text-zinc-600 dark:text-zinc-300">
                        {t('onboarding.labels.dragDrop') || 'CV\'nizi sürükleyin veya seçin'}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {t('onboarding.help.cvFormats') || 'PDF, DOC veya DOCX • Max 5MB'}
                      </p>
                    </div>
                  )}
                  <input
                    id="cv-upload"
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => handleCVFileChange(e.target.files?.[0])}
                    disabled={loading}
                  />
                </label>

                {cvFile && (
                  <button
                    type="button"
                    onClick={() => setCvFile(null)}
                    className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-red-500 transition-colors"
                  >
                    <X className="w-3 h-3" /> {t('common.remove') || 'Kaldır'}
                  </button>
                )}
              </div>

              {parsedProfile && (
                <div className="p-4 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <h3 className="font-bold text-zinc-900 dark:text-white">CV Başarıyla Okundu</h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    {parsedProfile.name && <p><span className="text-zinc-500 font-medium">İsim:</span> <span className="text-zinc-900 dark:text-zinc-100 font-semibold">{parsedProfile.name}</span></p>}
                    {parsedProfile.headline && <p><span className="text-zinc-500 font-medium">Unvan:</span> <span className="text-zinc-900 dark:text-zinc-100">{parsedProfile.headline}</span></p>}
                    {parsedProfile.skills && parsedProfile.skills.length > 0 && (
                      <p><span className="text-zinc-500 font-medium">Yetenekler:</span> <span className="text-zinc-900 dark:text-zinc-100">{parsedProfile.skills.slice(0, 5).join(', ')}{parsedProfile.skills.length > 5 ? '...' : ''}</span></p>
                    )}
                  </div>
                </div>
              )}

              {error && (
                <div className="flex items-start gap-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/50 p-3">
                  <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep('avatar')}
                  disabled={loading}
                  className="h-12 px-5 rounded-full border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                >
                  <ArrowLeft className="w-4 h-4 mr-1.5" />
                  {t('common.back') || 'Geri'}
                </Button>
                
                {parsedProfile ? (
                  <Button
                    onClick={handleProceedToComplete}
                    disabled={loading}
                    className="flex-1 h-12 rounded-full bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-100 text-white font-bold text-sm"
                  >
                    {t('onboarding.buttons.next') || 'Devam Et'} <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleCVUpload}
                    disabled={loading || (!cvFile && !cvError)}
                    className="flex-1 h-12 rounded-full bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-100 text-white font-bold text-sm"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : cvFile ? (
                      <>{t('onboarding.buttons.upload') || 'Yükle ve Oku'} <ArrowRight className="w-4 h-4 ml-2" /></>
                    ) : (
                      <>Atla <ArrowRight className="w-4 h-4 ml-2" /></>
                    )}
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* ─── STEP 3: COMPLETE ─── */}
          {step === 'complete' && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-amber-50 dark:bg-amber-500/10 rounded-2xl shrink-0">
                  <Sparkles className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-zinc-900 dark:text-white leading-tight">
                    {t('onboarding.title.complete') || 'Profil Hazır!'}
                  </h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                    {t('onboarding.description.complete') || 'Her şey ayarlandı, şimdi turu başlatıyoruz'}
                  </p>
                </div>
              </div>

              {/* Success summary */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-4">
                  <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                      {t('onboarding.success.username') || 'Kullanıcı adı ayarlandı'}
                    </p>
                    <p className="text-xs text-zinc-400">@{username}</p>
                  </div>
                </div>

                {cvUrl && (
                  <div className="flex items-center gap-3 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-4">
                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                        {t('onboarding.success.cvUploaded') || 'CV yüklendi'}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {t('onboarding.success.cvProcessing') || 'Profil bilgileri işleniyor...'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-amber-100 dark:border-amber-900/30 bg-amber-50/50 dark:bg-amber-500/5 p-4">
                <p className="text-sm text-amber-700 dark:text-amber-400">
                  {t('onboarding.info.next') || 'Şimdi dashboard\'u tanıtacak ve tüm özellikleri keşfedeceksiniz.'}
                </p>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/50 p-3">
                  <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              <Button
                onClick={handleComplete}
                disabled={loading}
                className="w-full h-12 rounded-full bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-100 text-white font-bold text-sm"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    {t('onboarding.buttons.startTour') || 'Turu Başlat'}
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
