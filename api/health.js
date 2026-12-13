const { getStagingSupabaseConfig } = require('./_preview-guard');

module.exports = (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const cfg = getStagingSupabaseConfig();
  return res.status(200).json({
    status: 'ok',
    environment: 'experimental-preview',
    branch: cfg.branch,
    safeDemoMode: cfg.demoMode,
    stagingConfigured: cfg.allowed,
    productionBackendBlocked: true,
    time: new Date().toISOString()
  });
};
