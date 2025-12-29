const getEnvVars = () => {
  if (__DEV__) {
    return {
      // API_URL: 'https://uat.dwellsmart.co.in/rest',
      API_URL: 'https://waveplus.dwellsmart.co.in/rest',
      // API_URL: 'http://192.168.1.22:8080/waveplusApp/rest',
      THEMECOLOR: '#F47A26',
      THEMECOLOR_SECONDARY: '#939597',
      DGCOLOR: "#FFA500",
      GRIDCOLOR: "#0074D9",
      PG_STATUS: "success",
      REFRESH_TOKEN_KEY: 'refreshTokenkey',
      AUTH_KEY: 'authKey',
      DEBUG: true,
    };
  } else {
    return {
      API_URL: 'https://waveplus.dwellsmart.co.in/rest',
      // API_URL: 'https://uat.dwellsmart.co.in/rest',
      // API_URL: 'http://192.168.1.22:8080/waveplusApp/rest',
      THEMECOLOR: '#F47A26',
      THEMECOLOR_SECONDARY: '#939597',
      DGCOLOR: "#FFA500",
      GRIDCOLOR: "#0074D9",
      PG_STATUS: "success",
      REFRESH_TOKEN_KEY: 'refreshTokenkey',
      AUTH_KEY: 'authKey',
      DEBUG: false,
    };
  }
};
export default getEnvVars;

