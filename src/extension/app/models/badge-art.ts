const OPENING = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">',
  '<defs><linearGradient id="gold" x1="0" x2="0" y1="0" y2="1">',
  '<stop offset="0" stop-color="#f3dc92"/><stop offset=".45" stop-color="#d4b25c"/>',
  '<stop offset=".7" stop-color="#a98a3a"/><stop offset="1" stop-color="#c9a24a"/>',
  "</linearGradient></defs>",
].join("");

const SQUARE = [
  '<rect width="32" height="32" rx="6" fill="#0b0a09"/>',
  '<rect x="1" y="1" width="30" height="30" rx="5" fill="none" stroke="#6e5a26"/>',
].join("");

const LETTER_A =
  '<path fill="url(#gold)" d="M27.48 26.30L27.50 26.53Q24.98 27.80 22.38 26.95L22.38 26.95Q19.62 26.07 17.63 23.19L17.63 23.19Q16.57 21.67 15.80 19.65L15.80 19.65L15.06 17.68L9.60 17.68L8.37 20.60Q8.25 20.90 8.25 21.09Q8.25 21.27 8.33 21.49Q8.41 21.71 8.68 21.89Q8.95 22.06 9.27 22.06L9.27 22.06L9.46 22.06L9.46 22.29L4.50 22.29L4.50 22.06L4.71 22.06Q5.24 22.06 5.76 21.75Q6.28 21.43 6.63 20.81L6.63 20.81L11.80 9.02Q10.89 6.98 9.87 6.22L9.87 6.22Q9.02 5.57 8.24 5.57Q7.46 5.57 6.79 5.80L6.79 5.80L6.75 5.57Q8.41 4.71 9.94 4.71L9.94 4.71Q11.84 4.71 13.35 6.19L13.35 6.19Q14.83 7.65 15.97 10.41L15.97 10.41L19.32 18.70Q21.22 23.40 23.22 25.16L23.22 25.16Q24.03 25.88 24.88 26.16Q25.74 26.44 26.33 26.44Q26.92 26.44 27.48 26.30L27.48 26.30ZM12.49 10.71L9.99 16.69L14.71 16.69L13.09 12.40Q12.98 12.08 12.77 11.51Q12.56 10.94 12.49 10.71L12.49 10.71Z"/>';

const CLOSING = "</svg>";

export const THE_BADGE_ART = OPENING + SQUARE + LETTER_A + CLOSING;

export const THE_LETTER_A_ART = OPENING + LETTER_A + CLOSING;
