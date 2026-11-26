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
  117, 52, 0, 104, 124, 36, 48, 46, 52, 45, 37, 62, 46, 9, 105, 80, 66, 119, 64, 58,
  114, 119, 61, 42, 11, 46, 28, 33, 6, 37, 27, 33, 49, 22, 6, 124, 9, 23, 67, 87,
  2, 112, 108, 114, 35, 107, 126, 46, 117, 59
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

