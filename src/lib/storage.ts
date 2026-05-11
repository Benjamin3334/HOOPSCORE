import { MatchSession } from '../types';

const STORAGE_KEY = 'hoops_score_history';

export const storage = {
  saveMatch: (match: MatchSession) => {
    const history = storage.getHistory();
    const newHistory = [match, ...history];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
  },
  getHistory: (): MatchSession[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },
  clearHistory: () => {
    localStorage.removeItem(STORAGE_KEY);
  },
  deleteMatch: (id: string) => {
    const history = storage.getHistory();
    const newHistory = history.filter(m => m.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
  }
};
