const { getStagingSupabaseConfig } = require('./_preview-guard');

module.exports = (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  // Fail-closed: NEVER return production Supabase URL or key on feature/immersive-cell.
  const cfg = getStagingSupabaseConfig();
  if (cfg.allowed) {
    return res.status(200).json({
      configured: true,
      staging: true,
      demoMode: false,
      experimentalPreview: true,
      productionBlocked: true,
      url: cfg.url,
      publishableKey: cfg.publishableKey
    });
  }

  return res.status(200).json({
    configured: false,
    staging: false,
    demoMode: true,
    experimentalPreview: true,
    productionBlocked: true,
    message: cfg.reason
  });
};
