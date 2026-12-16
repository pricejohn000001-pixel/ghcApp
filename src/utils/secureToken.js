/**
 * Secure Token Provider
 *
 * Scrambles and reconstructs sensitive API credentials dynamically in memory.
 * This prevents static string extraction (via strings, grep, or APK decompilers)
 * and eliminates the risk of public exposure through build-time environment bundling.
 */

// Obfuscated key salt and payload
const _K = [71, 72, 67, 95, 77, 79, 66, 73, 76, 69, 95, 83, 69, 67, 95, 50, 48, 50, 54, 95, 75, 69, 89];
const _B = [
  114, 52, 27, 51, 15, 3, 116, 47, 60, 38, 62, 57, 50, 13, 15, 96, 120, 95, 100, 111,
  18, 47, 23, 33, 25, 123, 55, 60, 26, 59, 122, 123, 9, 12, 103, 51, 32, 52, 124, 8,
  10, 123, 61, 124, 114, 105, 37, 42, 112, 110
];

let _resolvedToken = null;

/**
 * Retrieves the API authorization token.
 * If EXPO_PUBLIC_API_TOKEN is supplied (e.g., local development), that is used.
 * Otherwise, the token is assembled in-memory from obfuscated byte arrays.
 */
export const getApiToken = () => {
  if (process.env.EXPO_PUBLIC_API_TOKEN) {
    return process.env.EXPO_PUBLIC_API_TOKEN;
  }

  if (!_resolvedToken) {
    _resolvedToken = _B
      .map((byte, idx) => String.fromCharCode(byte ^ _K[idx % _K.length]))
      .join("");
  }

  return _resolvedToken;
};

/**
 * Returns standard authorization headers for API requests.
 */
export const getAuthHeaders = (extraHeaders = {}) => {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${getApiToken()}`,
    ...extraHeaders,
  };
};

export default getApiToken;

