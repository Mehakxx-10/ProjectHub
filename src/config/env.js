// Single place that reads Vite environment variables (VITE_* only are exposed to the browser).
// Defaults keep the app working even if .env is missing.
export const GITHUB_API_URL = import.meta.env.VITE_GITHUB_API_URL || 'https://api.github.com';
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'ProjectHub';
export const IS_PROD = import.meta.env.PROD;
