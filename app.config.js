module.exports = ({ config }) => {
  const projectId = config.extra?.eas?.projectId;

  if (!projectId) {
    throw new Error("Missing extra.eas.projectId required for Expo Updates.");
  }

  return {
    ...config,
    runtimeVersion: {
      policy: "fingerprint",
    },
    updates: {
      ...config.updates,
      enabled: true,
      url: `https://u.expo.dev/${projectId}`,
      checkAutomatically: "ON_LOAD",
      fallbackToCacheTimeout: 0,
    },
  };
};
