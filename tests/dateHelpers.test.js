const { calculateBusinessDays, isDateInPast } = require('../src/utils/dateHelpers');

describe('Date Helpers', () => {
  describe('calculateBusinessDays', () => {
    it('should count weekdays only', () => {
      const result = calculateBusinessDays('2026-04-13', '2026-04-17');
      expect(result).toBe(5);
    });

    it('should return 0 for weekend-only range', () => {
      const result = calculateBusinessDays('2026-04-11', '2026-04-12');
      expect(result).toBe(0);
    });

    it('should handle single day', () => {
      const result = calculateBusinessDays('2026-04-13', '2026-04-13');
      expect(result).toBe(1);
    });
  });

  describe('isDateInPast', () => {
    it('should return true for past dates', () => {
      expect(isDateInPast('2020-01-01')).toBe(true);
    });

    it('should return false for future dates', () => {
      const future = new Date();
      future.setDate(future.getDate() + 30);
      expect(isDateInPast(future.toISOString())).toBe(false);
    });
  });
});
