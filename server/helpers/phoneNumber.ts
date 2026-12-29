import { parsePhoneNumberFromString } from "libphonenumber-js/max";

/** Numbers without a country code are read as numbers in this country. */
const DEFAULT_COUNTRY = "NG";
const NIGERIAN_PREFIX = "+234";

/**
 * Returns a phone number in international format, e.g. "+2348031234567", or null if it isn't a
 * valid number. It accepts spaces and dashes, and a leading 0 that Excel dropped.
 */
export const toInternationalNumber = (text: string): string | null => {
  const phoneNumber = parsePhoneNumberFromString(text, DEFAULT_COUNTRY);
  return phoneNumber?.isValid() ? phoneNumber.number : null;
};

export const isNigerianNumber = (phone: string): boolean =>
  phone.startsWith(NIGERIAN_PREFIX);
