import React from 'react';
import { useI18n } from '@/lib/i18n/I18nContext';
import ResponsiveSelect from '@/components/ui/responsive-select';
import { Globe } from 'lucide-react';

// Language selector for the Settings → Account tab. Reads and writes the
// active language through the I18nContext provider. The choice persists to
// localStorage (instant) and to the UserPreference entity (cross-device).
export default function LanguageSelector() {
  const { language, setLanguage, t } = useI18n();

  return (
    <div className="rounded-2xl bg-card border border-border p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Globe size={16} className="text-muted-foreground shrink-0" />
        <div>
          <p className="text-sm font-medium">{t('settings.language')}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{t('settings.languageDescription')}</p>
        </div>
      </div>
      <ResponsiveSelect
        value={language}
        onValueChange={setLanguage}
        options={[
          { value: 'en', label: t('settings.languageEnglish') },
          { value: 'es', label: t('settings.languageSpanish') },
        ]}
        ariaLabel={t('settings.language')}
        className="h-11"
      />
    </div>
  );
}