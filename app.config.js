const app = require('./app.json').expo;
const projectId = app.extra?.eas?.projectId;

if (!projectId) {
  throw new Error('extra.eas.projectId est requis pour activer Expo Updates.');
}

module.exports = ({ config }) => ({
  ...config,
  ...app,
  updates: {
    ...app.updates,
    enabled: true,
    checkAutomatically: 'ON_LOAD',
    fallbackToCacheTimeout: 0,
    url: `https://u.expo.dev/${projectId}`,
  },
  runtimeVersion: {
    policy: 'fingerprint',
  },
});
