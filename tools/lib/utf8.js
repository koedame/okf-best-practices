/** Decodes bytes as UTF-8 and throws on invalid bytes instead of replacing them with U+FFFD. */
const strict = new TextDecoder('utf-8', { fatal: true });

/** Returns true when `buffer` is valid UTF-8. */
export const isValidUtf8 = (buffer) => {
  try {
    strict.decode(buffer);
    return true;
  } catch {
    return false;
  }
};

/** Returns the text of `buffer`; throws an Error that names the problem when it is not valid UTF-8. */
export const decodeUtf8 = (buffer) => {
  try {
    return strict.decode(buffer);
  } catch {
    throw new Error('not valid UTF-8');
  }
};
