export const formatNumber = (num: number): string => {
  if (num >= 10000000) {
    return `${(num / 10000000).toFixed(2)} Cr`;
  }
  if (num >= 100000) {
    return `${(num / 100000).toFixed(2)} L`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(2)} K`;
  }
  return num.toString();
};

export const formatCurrency = (amount: number): string => {
  return `₹${formatNumber(amount)}`;
};

export const getMonthName = (month: number, lang: 'en' | 'hi' = 'en'): string => {
  const monthsEn = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const monthsHi = [
    'जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
    'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'
  ];

  return lang === 'hi' ? monthsHi[month - 1] : monthsEn[month - 1];
};

export const getPerformanceColor = (percentage: number): string => {
  if (percentage >= 80) return 'text-green-600';
  if (percentage >= 60) return 'text-yellow-600';
  if (percentage >= 40) return 'text-orange-600';
  return 'text-red-600';
};

export const getPerformanceStatus = (percentage: number, lang: 'en' | 'hi' = 'en'): string => {
  if (lang === 'hi') {
    if (percentage >= 80) return 'बहुत अच्छा';
    if (percentage >= 60) return 'अच्छा';
    if (percentage >= 40) return 'औसत';
    return 'सुधार की आवश्यकता';
  }

  if (percentage >= 80) return 'Excellent';
  if (percentage >= 60) return 'Good';
  if (percentage >= 40) return 'Average';
  return 'Needs Improvement';
};
