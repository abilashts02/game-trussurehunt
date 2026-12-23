export type GameId =
  | "sliding-puzzle"
  | "guess-word"
  | "memory-match"
  | "ornament-sequence";

export interface GameConfig {
  id: GameId;
  pin: string;
  title: string;
  shortTitle: string;
  description: string;
  instructions: string;
  treasureClue: string;
  sealLabel: string;
}

export const CHRISTMAS_GAMES: readonly GameConfig[] = [
  {
    id: "sliding-puzzle",
    pin: "5836",
    title: "Workshop Sliding Puzzle",
    shortTitle: "Sliding Puzzle",
    description: "Slide the wooden workshop tiles back into order from 1 to 8.",
    instructions:
      "Click or tap any tile adjacent to the empty space, or use your arrow keys, to arrange tiles 1 through 8 in order.",
    treasureClue:
      "Once a place for busy minds and daily tasks, now quiet and empty. Find the office where nobody works today.",
    sealLabel: "Pine Seal",
  },
  {
    id: "guess-word",
    pin: "2471",
    title: "Santa's Word Guess",
    shortTitle: "Guess Word",
    description: "Uncover the secret 4-letter Christmas word in six tries.",
    instructions:
      "Use the festive clue and type a 4-letter Christmas word. Green means right letter and spot; gold means right letter, wrong spot.",
    treasureClue:
      "Desks may be waiting, but no one is there. Find the office where work has taken a temporary break.",
    sealLabel: "Holly Seal",
  },
  {
    id: "memory-match",
    pin: "9164",
    title: "Ornament Memory Match",
    shortTitle: "Memory Match",
    description: "Flip the holiday cards to pair all eight festive ornaments.",
    instructions:
      "Flip two cards at a time to find all 8 matching Christmas ornament pairs in as few moves as possible.",
    treasureClue:
      "Your six challenges are complete! Find the person wearing the special band and deliver the secret dialogue.\n\nഒറ്റക്കെട്ടായി മുന്നേറി, ഓരോ കടമ്പയും വിജയിച്ചു. ടീമായി ഞങ്ങൾ ഇവിടെ എത്തി! ഇനി ആ നിധി ഞങ്ങൾക്ക് സ്വന്തമാക്കണം ആ നിധി ഞാൻ ഇങ് എടുക്കുവാ",
    sealLabel: "Star Seal",
  },
  {
    id: "ornament-sequence",
    pin: "3528",
    title: "North Pole Sequence",
    shortTitle: "Ornament Sequence",
    description: "Watch the glowing holiday ornaments and repeat the pattern through Round 6.",
    instructions:
      "Press Start, watch the ornaments light up in order, and repeat the exact sequence. Complete all 6 rounds to earn the Bell Seal!",
    treasureClue:
      "A workplace with no workers, a room with no sound. Find the unused office waiting to be found.",
    sealLabel: "Bell Seal",
  },
] as const;

export function findGameByPin(pin: string): GameConfig | undefined {
  const normalized = pin.trim();
  return CHRISTMAS_GAMES.find((game) => game.pin === normalized);
}
