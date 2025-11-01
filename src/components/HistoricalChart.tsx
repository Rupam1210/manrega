import { DistrictPerformance } from '../types';
import { getMonthName } from '../utils/formatters';
import { TrendingUp } from 'lucide-react';

interface HistoricalChartProps {
  data: DistrictPerformance[];
  language: 'en' | 'hi';
}

export function HistoricalChart({ data, language }: HistoricalChartProps) {
  const sortedData = [...data].reverse().slice(-6);
  const maxValue = Math.max(...sortedData.map(d => d.persondays_generated));

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-6">
        <TrendingUp className="w-6 h-6 text-blue-600" />
        <h3 className="text-xl font-semibold text-gray-800">
          {language === 'hi' ? 'पिछले 6 महीनों का प्रदर्शन' : 'Last 6 Months Performance'}
        </h3>
      </div>

      <div className="space-y-6">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-3">
            {language === 'hi' ? 'व्यक्ति-दिवस उत्पन्न' : 'Person-Days Generated'}
          </p>
          <div className="space-y-3">
            {sortedData.map((item, index) => {
              const percentage = (item.persondays_generated / maxValue) * 100;
              return (
                <div key={index} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-700 font-medium">
                      {getMonthName(item.month, language)} {item.year}
                    </span>
                    <span className="text-gray-900 font-bold">
                      {item.persondays_generated.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-4 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                      style={{ width: `${percentage}%` }}
                    >
                      {percentage > 20 && (
                        <span className="text-xs text-white font-semibold">
                          {percentage.toFixed(0)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-3">
              {language === 'hi' ? 'सक्रिय कामगारों का रुझान' : 'Active Workers Trend'}
            </p>
            <div className="space-y-2">
              {sortedData.slice(-3).map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-xs text-gray-600">
                    {getMonthName(item.month, language).substring(0, 3)} {item.year}
                  </span>
                  <span className="text-sm font-semibold text-gray-900">
                    {item.active_workers.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-600 mb-3">
              {language === 'hi' ? 'पूर्ण कार्यों का रुझान' : 'Completed Works Trend'}
            </p>
            <div className="space-y-2">
              {sortedData.slice(-3).map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-xs text-gray-600">
                    {getMonthName(item.month, language).substring(0, 3)} {item.year}
                  </span>
                  <span className="text-sm font-semibold text-gray-900">
                    {item.works_completed.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
        <p className="text-sm text-green-800">
          {language === 'hi'
            ? '📊 यह डेटा जिले में मनरेगा योजना की प्रगति को दर्शाता है। उच्च संख्या बेहतर रोजगार सृजन को दर्शाती है।'
            : '📊 This data shows the progress of MGNREGA scheme in your district. Higher numbers indicate better employment generation.'}
        </p>
      </div>
    </div>
  );
}
