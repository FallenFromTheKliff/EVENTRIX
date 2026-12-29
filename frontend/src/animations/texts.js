const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&@";

export const rolls = 5;
export const rollDelay = 80;
export const scramble = (text, solved) => [...text].map((char, i) => i < solved || char === " " ? char : letters[Math.floor(Math.random() * letters.length)]).join("");
export const countUp = (value) => ({
  initial: { "--count": 0 },
  animate: { "--count": value },
  transition: { duration: 0.5, ease: "easeOut" }
});