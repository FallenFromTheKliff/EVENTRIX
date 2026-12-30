const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&@";

export const rolls = 5;
export const rollDelay = 80;
export const scramble = (text, solved) => [...text].map((char, i) => i < solved || char === " " ? char : letters[Math.floor(Math.random() * letters.length)]).join("");
export const dial = (digit, place) => ({
  initial: { y: "0%" },
  animate: { y: `${digit * -10}%` },
  transition: { duration: 0.4, delay: place * 0.02, ease: [0.22, 1, 0.36, 1] }
});