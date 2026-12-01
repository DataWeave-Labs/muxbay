import path from 'path';

export const dayDirPath = (sessionsRoot: string, date: Date): string =>
  path.join(
    sessionsRoot,
    String(date.getFullYear()),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  );
