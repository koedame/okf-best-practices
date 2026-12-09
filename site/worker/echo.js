const MAX_ECHOED_CHARACTERS = 80;
const NOT_PRINTABLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u;

export function echo(value) {
  const printable = [...String(value)].filter((character) => !NOT_PRINTABLE.test(character));
  const shown = printable.slice(0, MAX_ECHOED_CHARACTERS).join('');
  return printable.length > MAX_ECHOED_CHARACTERS ? `${shown}…` : shown;
}
