import { useState, useEffect } from 'react';
import {
  Users,
  Briefcase,
  TrendingUp,
  IndianRupee,
  CheckCircle,
  Clock,
  Calendar,
  Loader,
  AlertCircle
} from 'lucide-react';
import { District, DistrictPerformance } from '../types';
import { districtService } from '../services/districtService';
import { PerformanceCard } from './PerformanceCard';
import { HistoricalChart } from './HistoricalChart';
import { getMonthName } from '../utils/formatters';

interface PerformanceDashboardProps {
  district: District;
  language: 'en' | 'hi';
}

export function PerformanceDashboard({ district, language }: PerformanceDashboardProps) {
  const [performance, setPerformance] = useState<DistrictPerformance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPerformanceData();
  }, [district]);

  const loadPerformanceData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await districtService.getDistrictPerformance(district.district_code);

      if (data.length === 0) {
        await districtService.syncData();
        const retryData = await districtService.getDistrictPerformance(district.district_code);
        setPerformance(retryData);
      } else {
        setPerformance(data);
      }
    } catch (err) {
      setError(language === 'hi' ? 'डेटा लोड करने में त्रुटि' : 'Error loading data');
      console.error('Failed to load performance data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-lg shadow-md">
        <Loader className="w-12 h-12 animate-spin text-blue-600 mb-4" />
        <p className="text-lg text-gray-600">
          {language === 'hi' ? 'डेटा लोड हो रहा है...' : 'Loading data...'}
        </p>
      </div>
    );
  }

  if (error || performance.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-lg shadow-md">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <p className="text-lg text-gray-600">
          {language === 'hi' ? 'डेटा उपलब्ध नहीं है' : 'No data available'}
        </p>
      </div>
    );
  }

  const latest = performance[0];
  const activeRate = (latest.active_workers / latest.total_workers) * 100;
  const jobCardUtilization = (latest.active_job_cards / latest.total_job_cards) * 100;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg shadow-md p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <Calendar className="w-8 h-8" />
          <h2 className="text-3xl font-bold">
            {language === 'hi' ? district.district_name_hi : district.district_name}
          </h2>
        </div>
        <p className="text-xl opacity-90">
          {getMonthName(latest.month, language)} {latest.year}
        </p>
        <p className="text-sm opacity-75 mt-2">
          {language === 'hi'
            ? 'मनरेगा योजना का प्रदर्शन'
            : 'MGNREGA Scheme Performance'}
        </p>
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded">
        <h3 className="font-semibold text-blue-900 mb-2">
          {language === 'hi' ? 'मनरेगा क्या है?' : 'What is MGNREGA?'}
        </h3>
        <p className="text-sm text-blue-800">
          {language === 'hi'
            ? 'महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार गारंटी अधिनियम (मनरेगा) भारत में ग्रामीण परिवारों को साल में 100 दिनों की गारंटीकृत मजदूरी रोजगार प्रदान करता है।'
            : 'Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA) provides guaranteed wage employment of 100 days per year to rural households in India.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <PerformanceCard
          title="Active Workers"
          titleHi="सक्रिय कामगार"
          value={latest.active_workers}
          icon={Users}
          color="border-blue-500"
          language={language}
          tooltip="Number of workers actively employed"
          tooltipHi="सक्रिय रूप से कार्यरत श्रमिकों की संख्या"
        />

        <PerformanceCard
          title="Job Cards Issued"
          titleHi="जारी जॉब कार्ड"
          value={latest.total_job_cards}
          icon={Briefcase}
          color="border-green-500"
          language={language}
          tooltip="Total job cards issued in the district"
          tooltipHi="जिले में जारी कुल जॉब कार्ड"
        />

        <PerformanceCard
          title="Person-Days Generated"
          titleHi="व्यक्ति-दिवस उत्पन्न"
          value={latest.persondays_generated}
          icon={TrendingUp}
          color="border-purple-500"
          language={language}
          tooltip="Total employment days provided"
          tooltipHi="प्रदान किए गए कुल रोजगार दिवस"
        />

        <PerformanceCard
          title="Average Wage/Day"
          titleHi="औसत वेतन/दिन"
          value={latest.average_wage_per_day}
          icon={IndianRupee}
          color="border-yellow-500"
          language={language}
          format="currency"
          tooltip="Average daily wage paid to workers"
          tooltipHi="श्रमिकों को दिया गया औसत दैनिक वेतन"
        />

        <PerformanceCard
          title="Works Completed"
          titleHi="पूर्ण कार्य"
          value={latest.works_completed}
          icon={CheckCircle}
          color="border-green-600"
          language={language}
          tooltip="Number of development works completed"
          tooltipHi="पूर्ण विकास कार्यों की संख्या"
        />

        <PerformanceCard
          title="Works Ongoing"
          titleHi="चल रहे कार्य"
          value={latest.works_ongoing}
          icon={Clock}
          color="border-orange-500"
          language={language}
          tooltip="Number of works currently in progress"
          tooltipHi="वर्तमान में प्रगति में कार्यों की संख्या"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">
            {language === 'hi' ? 'कार्यकर्ता भागीदारी' : 'Worker Participation'}
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">
                  {language === 'hi' ? 'सक्रिय दर' : 'Active Rate'}
                </span>
                <span className="text-sm font-semibold text-gray-800">
                  {activeRate.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-blue-600 h-3 rounded-full transition-all"
                  style={{ width: `${Math.min(activeRate, 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">
                  {language === 'hi' ? 'जॉब कार्ड उपयोग' : 'Job Card Utilization'}
                </span>
                <span className="text-sm font-semibold text-gray-800">
                  {jobCardUtilization.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-green-600 h-3 rounded-full transition-all"
                  style={{ width: `${Math.min(jobCardUtilization, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">
            {language === 'hi' ? 'मुख्य तथ्य' : 'Key Facts'}
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">
                {language === 'hi' ? 'परिवारों को रोजगार' : 'Households Employed'}
              </span>
              <span className="text-lg font-bold text-gray-900">
                {latest.households_employed.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">
                {language === 'hi' ? 'कुल व्यय (लाख)' : 'Total Expenditure (Lakhs)'}
              </span>
              <span className="text-lg font-bold text-gray-900">
                ₹{latest.total_expenditure.toFixed(2)}L
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">
                {language === 'hi' ? 'कुल श्रमिक' : 'Total Workers'}
              </span>
              <span className="text-lg font-bold text-gray-900">
                {latest.total_workers.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      <HistoricalChart
        data={performance}
        language={language}
      />
    </div>
  );
}
