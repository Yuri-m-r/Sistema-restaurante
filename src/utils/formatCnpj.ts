// ------------- Constants -------------
const CNPJ_MAX_LENGTH = 14;
const CNPJ_BASE_LENGTH = 12;

// ------------- Format CNPJ mask -------------
export const formatCnpj = (value: string) => {
  const cleaned = value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, CNPJ_MAX_LENGTH);

  const chars = cleaned
    .split("")
    .filter((char, index) => index < CNPJ_BASE_LENGTH || /\d/.test(char))
    .join("");

  let masked = chars.slice(0, 2);

  if (chars.length > 2) masked += `.${chars.slice(2, 5)}`;
  if (chars.length > 5) masked += `.${chars.slice(5, 8)}`;
  if (chars.length > 8) masked += `/${chars.slice(8, 12)}`;
  if (chars.length > 12) masked += `-${chars.slice(12, 14)}`;

  return masked;
};
