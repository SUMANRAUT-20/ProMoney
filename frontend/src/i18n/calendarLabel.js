export function calendarLabel(locale, options, t) {
  const formatter = new Intl.DateTimeFormat(locale, options);
  if (!locale.startsWith('ne') || formatter.resolvedOptions().locale.startsWith('ne')) {
    return formatter.format;
  }
  // Some Chromium installations fall back to English month names for Nepali.
  const monthNames = t('calendar.months').split(' · ');
  return (date) => {
    const month = options.timeZone === 'UTC' ? date.getUTCMonth() : date.getMonth();
    return formatter.formatToParts(date).map((part) => part.type === 'month' ? monthNames[month] : part.value).join('');
  };
}
