import { CHRISTMAS_JOKES } from '../constants';

/**
 * Returns a random Christmas joke from the local collection.
 * Replaces the previous AI-generated service.
 */
export const getChristmasJoke = async (): Promise<string> => {
  // Simulate a tiny network delay for effect, or just return instantly.
  return new Promise((resolve) => {
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * CHRISTMAS_JOKES.length);
      resolve(CHRISTMAS_JOKES[randomIndex]);
    }, 300);
  });
};
