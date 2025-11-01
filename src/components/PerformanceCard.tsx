import { LucideIcon } from 'lucide-react';
import { formatNumber } from '../utils/formatters';

interface PerformanceCardProps {
  title: string;
  titleHi: string;
  value: number;
  icon: LucideIcon;
  color: string;
  language: 'en' | 'hi';
  tooltip?: string;
  tooltipHi?: string;
  format?: 'number' | 'currency' | 'percentage';
}

export function PerformanceCard({
  title,
  titleHi,
  value,
  icon: Icon,
  color,
  language,
  tooltip,
  tooltipHi,
  format = 'number'
}: PerformanceCardProps) {
  const formatValue = () => {
    if (format === 'currency') {
      return `₹${formatNumber(value)}`;
    }
    if (format === 'percentage') {
      return `${value.toFixed(1)}%`;
    }
    return formatNumber(value);
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${color} hover:shadow-lg transition-shadow`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Icon className={`w-6 h-6 ${color.replace('border-', 'text-')}`} />
            <h3 className="text-sm font-medium text-gray-600">
              {language === 'hi' ? titleHi : title}
            </h3>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {formatValue()}
          </p>
          {(tooltip || tooltipHi) && (
            <p className="text-xs text-gray-500 mt-2">
              {language === 'hi' ? tooltipHi : tooltip}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
