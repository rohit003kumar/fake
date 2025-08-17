// Environment configuration for the application
export const config = {
  // API Configuration
  apiUrl: import.meta.env.VITE_API_URL || 'https://firstservice-1.onrender.com',
  
  // App Configuration
  appName: import.meta.env.VITE_APP_NAME || 'DhobiXpress',
  appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0',
  
  // Feature Flags
  enableLocationServices: true,
  enableGeocoding: true,
  
  // Timeouts
  geocodingTimeout: 10000, // 10 seconds
  locationTimeout: 20000,  // 20 seconds
  
  // Default values
  defaultCountryCode: 'in',
  defaultGeocodingLimit: 5,
  defaultZoomLevel: 18
};

// Helper function to get API endpoint
export const getApiEndpoint = (endpoint: string): string => {
  return `${config.apiUrl}${endpoint}`;
};

// Helper function to get geocoding endpoint
export const getGeocodingEndpoint = (type: 'search' | 'reverse'): string => {
  return getApiEndpoint(`/api/geocoding/${type}`);
};

export default config;
