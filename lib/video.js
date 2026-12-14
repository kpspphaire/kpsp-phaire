export const PART = 3000000;
export const LIMIT = 60000000;

// Older listings store one URL instead of an array.
export const videoList = value => [value].flat().filter(Boolean);
