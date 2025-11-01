import { useState } from 'react';
import { DistrictSelector } from './components/DistrictSelector';
import { PerformanceDashboard } from './components/PerformanceDashboard';
import { LanguageToggle } from './components/LanguageToggle';
import { District } from './types';
import { BookOpen, Heart } from 'lucide-react';

function App() {
  const [selectedDistrict, setSelectedDistrict] = useState<District | null>(null);
  const [language, setLanguage] = useState<'en' | 'hi'>('hi');

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'hi' : 'en');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <header className="bg-white shadow-md border-b-4 border-orange-500">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-orange-500 to-green-600 p-3 rounded-lg">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                  {language === 'hi' ? 'हमारी आवाज़, हमारे अधिकार' : 'Our Voice, Our Rights'}
                </h1>
                <p className="text-sm text-gray-600">
                  {language === 'hi' ? 'मनरेगा प्रदर्शन ट्रैकर - उत्तर प्रदेश' : 'MGNREGA Performance Tracker - Uttar Pradesh'}
                </p>
              </div>
            </div>
            <LanguageToggle language={language} onToggle={toggleLanguage} />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 bg-gradient-to-r from-orange-100 to-green-100 border-l-4 border-orange-500 p-6 rounded-lg shadow-md">
          <div className="flex items-start gap-3">
            <Heart className="w-6 h-6 text-orange-600 flex-shrink-0 mt-1" />
            <div>
              <h2 className="text-lg font-bold text-gray-800 mb-2">
                {language === 'hi' ? 'स्वागत है!' : 'Welcome!'}
              </h2>
              <p className="text-gray-700 leading-relaxed">
                {language === 'hi'
                  ? 'यह वेबसाइट आपको आपके जिले में मनरेगा योजना के प्रदर्शन को समझने में मदद करती है। मनरेगा एक सरकारी योजना है जो ग्रामीण क्षेत्रों में लोगों को रोजगार देती है। यहां आप देख सकते हैं कि आपके जिले में कितने लोगों को काम मिल रहा है, कितना पैसा खर्च हो रहा है, और कौन से विकास कार्य हो रहे हैं।'
                  : 'This website helps you understand the performance of MGNREGA scheme in your district. MGNREGA is a government program that provides employment to people in rural areas. Here you can see how many people are getting work in your district, how much money is being spent, and what development works are happening.'}
              </p>
            </div>
          </div>
        </div>

        {!selectedDistrict ? (
          <div className="max-w-2xl mx-auto">
            <DistrictSelector
              onSelectDistrict={setSelectedDistrict}
              selectedDistrict={selectedDistrict}
              language={language}
            />
          </div>
        ) : (
          <div className="space-y-6">
            <button
              onClick={() => setSelectedDistrict(null)}
              className="text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-2 transition-colors"
            >
              ← {language === 'hi' ? 'जिला बदलें' : 'Change District'}
            </button>
            <PerformanceDashboard district={selectedDistrict} language={language} />
          </div>
        )}
      </main>

      <footer className="bg-gray-800 text-white mt-12">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-bold mb-3">
                {language === 'hi' ? 'परियोजना के बारे में' : 'About This Project'}
              </h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                {language === 'hi'
                  ? 'यह एक नागरिक-केंद्रित पहल है जो मनरेगा डेटा को आम लोगों के लिए सुलभ बनाती है। हम सरकारी खुले डेटा का उपयोग करते हैं और इसे समझने में आसान तरीके से प्रस्तुत करते हैं।'
                  : 'This is a citizen-centric initiative that makes MGNREGA data accessible to common people. We use government open data and present it in an easy-to-understand manner.'}
              </p>
            </div>
            <div>
              <h3 className="text-lg font-bold mb-3">
                {language === 'hi' ? 'डेटा स्रोत' : 'Data Source'}
              </h3>
              <p className="text-gray-300 text-sm">
                {language === 'hi'
                  ? 'डेटा भारत सरकार के ओपन डेटा प्लेटफॉर्म (data.gov.in) से प्राप्त किया गया है और हमारे डेटाबेस में कैश किया गया है ताकि तेज़ और विश्वसनीय पहुंच सुनिश्चित हो सके।'
                  : 'Data is sourced from Government of India Open Data Platform (data.gov.in) and cached in our database to ensure fast and reliable access.'}
              </p>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-6 text-center">
            <p className="text-gray-400 text-sm">
              {language === 'hi'
                ? '© 2025 हमारी आवाज़, हमारे अधिकार | सभी अधिकार सुरक्षित'
                : '© 2025 Our Voice, Our Rights | All rights reserved'}
            </p>
            <p className="text-gray-500 text-xs mt-2">
              {language === 'hi'
                ? 'उत्पादन-तैयार वास्तुकला के साथ बनाया गया | React + Supabase'
                : 'Built with production-ready architecture | React + Supabase'}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
