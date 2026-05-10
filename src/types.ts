export interface Team {
  name: string;
  score: number;
}

export interface MatchSession {
  id: string;
  teamA: Team;
  teamB: Team;
  quarter: number;
  date: string;
  duration: number; // Final game time or duration
  isFinished: boolean;
}

export type Screen = 'setup' | 'scoreboard' | 'history';
