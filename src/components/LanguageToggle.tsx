import { Languages } from 'lucide-react';

interface LanguageToggleProps {
  language: 'en' | 'hi';
  onToggle: () => void;
}

export function LanguageToggle({ language, onToggle }: LanguageToggleProps) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border-2 border-gray-200"
    >
      <Languages className="w-5 h-5 text-blue-600" />
      <span className="font-semibold text-gray-700">
        {language === 'en' ? 'हिंदी' : 'English'}
      </span>
    </button>
  );
}
