
export const POST_IT_BG_COLORS = [
  '#fff1e0', // Light Peach
  '#e0fff0', // Light Mint
  '#ebe0ff', // Light Lavender
  '#ffe0e0', // Light Pink
  '#fffde0', // Light Yellow
  '#e0f2ff', // Light Blue
];

let lastColorIndex = -1;

export function getNextColor(): string {
  lastColorIndex = (lastColorIndex + 1) % POST_IT_BG_COLORS.length;
  return POST_IT_BG_COLORS[lastColorIndex];
}

    