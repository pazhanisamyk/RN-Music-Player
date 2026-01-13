export type LyricLine = {
  time: number;
  text: string;
};

export function parseLRC(lrc: string): LyricLine[] {
  const lines = lrc.split('\n');
  const result: LyricLine[] = [];

  for (const line of lines) {
    const match = line.match(/\[(\d+):(\d+(?:\.\d+)?)\](.*)/);
    if (!match) {
      continue;
    }

    const min = parseInt(match[1], 10);
    const sec = parseFloat(match[2]);
    const time = min * 60 + sec;

    result.push({
      time,
      text: match[3].trim(),
    });
  }

  return result.sort((a, b) => a.time - b.time);
}
