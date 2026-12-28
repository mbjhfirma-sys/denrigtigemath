// Lessons with a checked Qwen task contract, separate from curriculum presence.
module.exports = [
  ...Array.from({ length: 7 }, (_, i) => `HF-MAT-C-01-0${i + 1}`),
  ...Array.from({ length: 7 }, (_, i) => `HF-MAT-C-03-0${i + 1}`),
  ...Array.from({ length: 7 }, (_, i) => `HF-MAT-C-04-0${i + 1}`),
  ...Array.from({ length: 6 }, (_, i) => `HF-MAT-C-05-0${i + 1}`)
];
