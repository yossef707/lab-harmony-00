/**
 * Convert numbers to words (Tafqit)
 * Supports English and Arabic
 */

// English number words
const englishOnes = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const englishTens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const englishScales = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];

// Arabic number words
const arabicOnes = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة',
  'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
const arabicTens = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
const arabicHundreds = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
const arabicScales = ['', 'ألف', 'مليون', 'مليار', 'تريليون'];

// Currency names
const currencies = {
  USD: { en: { single: 'Dollar', plural: 'Dollars' }, ar: { single: 'دولار', plural: 'دولارات' } },
  SDG: { en: { single: 'Pound', plural: 'Pounds' }, ar: { single: 'جنيه', plural: 'جنيهات' } },
  EUR: { en: { single: 'Euro', plural: 'Euros' }, ar: { single: 'يورو', plural: 'يوروهات' } },
  SAR: { en: { single: 'Riyal', plural: 'Riyals' }, ar: { single: 'ريال', plural: 'ريالات' } },
  AED: { en: { single: 'Dirham', plural: 'Dirhams' }, ar: { single: 'درهم', plural: 'دراهم' } },
};

const fractions = {
  USD: { en: { single: 'Cent', plural: 'Cents' }, ar: { single: 'سنت', plural: 'سنتات' } },
  SDG: { en: { single: 'Piaster', plural: 'Piasters' }, ar: { single: 'قرش', plural: 'قروش' } },
  EUR: { en: { single: 'Cent', plural: 'Cents' }, ar: { single: 'سنت', plural: 'سنتات' } },
  SAR: { en: { single: 'Halala', plural: 'Halalas' }, ar: { single: 'هللة', plural: 'هللات' } },
  AED: { en: { single: 'Fil', plural: 'Fils' }, ar: { single: 'فلس', plural: 'فلوس' } },
};

/**
 * Convert a number less than 1000 to English words
 */
function convertHundredsEn(num: number): string {
  if (num === 0) return '';
  
  let result = '';
  
  if (num >= 100) {
    result += englishOnes[Math.floor(num / 100)] + ' Hundred';
    num %= 100;
    if (num > 0) result += ' ';
  }
  
  if (num >= 20) {
    result += englishTens[Math.floor(num / 10)];
    if (num % 10 > 0) result += '-' + englishOnes[num % 10];
  } else if (num > 0) {
    result += englishOnes[num];
  }
  
  return result;
}

/**
 * Convert a number less than 1000 to Arabic words
 */
function convertHundredsAr(num: number): string {
  if (num === 0) return '';
  
  let result = '';
  
  // Handle hundreds
  if (num >= 100) {
    result += arabicHundreds[Math.floor(num / 100)];
    num %= 100;
    if (num > 0) result += ' و';
  }
  
  // Handle tens and ones
  if (num >= 20) {
    const tens = Math.floor(num / 10);
    const ones = num % 10;
    if (ones > 0) {
      result += arabicOnes[ones] + ' و';
    }
    result += arabicTens[tens];
  } else if (num > 0) {
    result += arabicOnes[num];
  }
  
  return result;
}

/**
 * Convert number to English words
 */
function toEnglishWords(num: number): string {
  if (num === 0) return 'Zero';
  if (num < 0) return 'Negative ' + toEnglishWords(Math.abs(num));
  
  let result = '';
  let scaleIndex = 0;
  
  while (num > 0) {
    const chunk = num % 1000;
    if (chunk > 0) {
      const chunkWords = convertHundredsEn(chunk);
      const scale = englishScales[scaleIndex];
      const prefix = chunkWords + (scale ? ' ' + scale : '');
      result = prefix + (result ? ' ' + result : '');
    }
    num = Math.floor(num / 1000);
    scaleIndex++;
  }
  
  return result;
}

/**
 * Convert number to Arabic words
 */
function toArabicWords(num: number): string {
  if (num === 0) return 'صفر';
  if (num < 0) return 'سالب ' + toArabicWords(Math.abs(num));
  
  let result = '';
  let scaleIndex = 0;
  
  while (num > 0) {
    const chunk = num % 1000;
    if (chunk > 0) {
      const chunkWords = convertHundredsAr(chunk);
      let scale = arabicScales[scaleIndex];
      
      // Handle special Arabic grammar for thousands
      if (scaleIndex === 1 && chunk >= 3 && chunk <= 10) {
        scale = 'آلاف';
      } else if (scaleIndex === 1 && (chunk === 1 || chunk === 2)) {
        // Special handling for 1000 and 2000
        if (chunk === 1) {
          result = 'ألف' + (result ? ' و' + result : '');
        } else {
          result = 'ألفان' + (result ? ' و' + result : '');
        }
        num = Math.floor(num / 1000);
        scaleIndex++;
        continue;
      }
      
      const prefix = chunkWords + (scale ? ' ' + scale : '');
      result = prefix + (result ? ' و' + result : '');
    }
    num = Math.floor(num / 1000);
    scaleIndex++;
  }
  
  return result;
}

/**
 * Convert a decimal number to words with currency
 * @param amount - The amount to convert
 * @param currency - Currency code (USD, SDG, EUR, SAR, AED)
 * @param language - Language code ('en' or 'ar')
 * @returns The amount in words
 */
export function numberToWords(amount: number, currency: string = 'SDG', language: 'en' | 'ar' = 'en'): string {
  if (isNaN(amount) || amount < 0) return '';
  
  const isArabic = language === 'ar';
  const currencyInfo = currencies[currency as keyof typeof currencies] || currencies.SDG;
  const fractionInfo = fractions[currency as keyof typeof fractions] || fractions.SDG;
  
  const integerPart = Math.floor(amount);
  const decimalPart = Math.round((amount - integerPart) * 100);
  
  let result = '';
  
  // Convert integer part
  if (integerPart > 0) {
    const integerWords = isArabic ? toArabicWords(integerPart) : toEnglishWords(integerPart);
    const currencyName = integerPart === 1 
      ? (isArabic ? currencyInfo.ar.single : currencyInfo.en.single)
      : (isArabic ? currencyInfo.ar.plural : currencyInfo.en.plural);
    result = integerWords + ' ' + currencyName;
  }
  
  // Add "and" and decimal part if exists
  if (decimalPart > 0) {
    const fractionWords = isArabic ? toArabicWords(decimalPart) : toEnglishWords(decimalPart);
    const fractionName = decimalPart === 1
      ? (isArabic ? fractionInfo.ar.single : fractionInfo.en.single)
      : (isArabic ? fractionInfo.ar.plural : fractionInfo.en.plural);
    
    if (result) {
      result += isArabic ? ' و' : ' and ';
    }
    result += fractionWords + ' ' + fractionName;
  }
  
  // Handle zero
  if (integerPart === 0 && decimalPart === 0) {
    result = isArabic ? 'صفر ' + currencyInfo.ar.plural : 'Zero ' + currencyInfo.en.plural;
  }
  
  return result;
}

/**
 * Convert amount to words for invoice/receipt
 * @param amount - The amount to convert
 * @param currency - Currency code
 * @param language - Language code
 * @returns Object with English and Arabic words
 */
export function amountToWordsForInvoice(amount: number, currency: string = 'SDG'): { english: string; arabic: string } {
  return {
    english: numberToWords(amount, currency, 'en') + ' Only',
    arabic: numberToWords(amount, currency, 'ar') + ' فقط',
  };
}

export default numberToWords;