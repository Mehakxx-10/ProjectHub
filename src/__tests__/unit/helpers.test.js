import { debounce, getInitials, percentage, slugify, pluralise, uid } from '../../utils/helpers.js';

describe('helpers (unit tests)', () => {
  describe('debounce', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    test('calls the function only once after the delay, using the last arguments', () => {
      const fn = jest.fn();
      const debounced = debounce(fn, 300);

      debounced('a');
      debounced('ab');
      debounced('abc');
      expect(fn).not.toHaveBeenCalled();

      jest.advanceTimersByTime(300);
      expect(fn).toHaveBeenCalledTimes(1);
      expect(fn).toHaveBeenCalledWith('abc');
    });
  });

  test('getInitials returns up to two uppercase letters', () => {
    expect(getInitials('mehak sharma')).toBe('MS');
    expect(getInitials('')).toBe('');
  });

  test('percentage handles division by zero', () => {
    expect(percentage(1, 0)).toBe(0);
    expect(percentage(1, 4)).toBe(25);
  });

  test('slugify and pluralise', () => {
    expect(slugify('  Hello World! ')).toBe('hello-world');
    expect(pluralise(1, 'task')).toBe('1 task');
    expect(pluralise(3, 'task')).toBe('3 tasks');
  });

  test('uid returns different ids', () => {
    expect(uid()).not.toBe(uid());
  });
});
