import { useState, useEffect } from 'react';
import { Search, MapPin, Loader } from 'lucide-react';
import { District } from '../types';
import { districtService } from '../services/districtService';

interface DistrictSelectorProps {
  onSelectDistrict: (district: District) => void;
  selectedDistrict: District | null;
  language: 'en' | 'hi';
}

export function DistrictSelector({ onSelectDistrict, selectedDistrict, language }: DistrictSelectorProps) {
  const [districts, setDistricts] = useState<District[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [detectingLocation, setDetectingLocation] = useState(false);

  useEffect(() => {
    loadDistricts();
  }, []);

  const loadDistricts = async () => {
    try {
      const data = await districtService.getAllDistricts();
      setDistricts(data);
    } catch (error) {
      console.error('Failed to load districts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDetectLocation = () => {
    setDetectingLocation(true);

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const detected = await districtService.detectLocationDistrict(
              position.coords.latitude,
              position.coords.longitude
            );

            if (detected) {
              const district = districts.find(d => d.district_code === detected.code);
              if (district) {
                onSelectDistrict(district);
              }
            }
          } catch (error) {
            console.error('Location detection failed:', error);
          } finally {
            setDetectingLocation(false);
          }
        },
        (error) => {
          console.error('Geolocation error:', error);
          setDetectingLocation(false);
        }
      );
    } else {
      setDetectingLocation(false);
      alert(language === 'hi' ? 'आपका ब्राउज़र लोकेशन का समर्थन नहीं करता' : 'Your browser does not support location');
    }
  };

  const filteredDistricts = districts.filter(d =>
    d.district_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.district_name_hi.includes(searchTerm)
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">
        {language === 'hi' ? 'अपना जिला चुनें' : 'Select Your District'}
      </h2>

      <div className="mb-4">
        <button
          onClick={handleDetectLocation}
          disabled={detectingLocation}
          className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
        >
          {detectingLocation ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              {language === 'hi' ? 'जिला खोज रहे हैं...' : 'Detecting Location...'}
            </>
          ) : (
            <>
              <MapPin className="w-5 h-5" />
              {language === 'hi' ? 'मेरी लोकेशन से खोजें' : 'Detect My Location'}
            </>
          )}
        </button>
      </div>

      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={language === 'hi' ? 'जिला खोजें...' : 'Search district...'}
            className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-lg"
          />
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto space-y-2">
        {filteredDistricts.map((district) => (
          <button
            key={district.id}
            onClick={() => onSelectDistrict(district)}
            className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
              selectedDistrict?.id === district.id
                ? 'border-blue-600 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
            }`}
          >
            <div className="font-semibold text-lg text-gray-800">
              {language === 'hi' ? district.district_name_hi : district.district_name}
            </div>
            <div className="text-sm text-gray-600">
              {language === 'hi' ? district.district_name : district.district_name_hi}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
