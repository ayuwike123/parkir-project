/**
 * Middleware untuk logging aktivitas user
 */
const pool = require('../config/database');
// Map role code to human friendly label
const roleLabel = (role) => {
  if (!role) return 'User';
  switch (role) {
    case 'admin': return 'Admin';
    case 'petugas': return 'Petugas Parkir';
    case 'owner': return 'Pemilik Parkir';
    default: return role.charAt(0).toUpperCase() + role.slice(1);
  }
};

// Translate HTTP method to Indonesian action verb
const methodVerb = (method) => {
  switch ((method || '').toUpperCase()) {
    case 'POST': return 'menambahkan';
    case 'PUT': return 'mengubah';
    case 'DELETE': return 'menghapus';
    default: return 'mengakses';
  }
};

// Mapping rules: regex -> { method?, describe: (user, req) => string, tabel?, allowWithoutUser? }
const mappingRules = [
  {
    pattern: /^\/api\/transaksi\/masuk$/i,
    method: 'POST',
    describe: () => 'Menambahkan transaksi parkir masuk',
    tabel: 'transaksi_parkir'
  },
  {
    pattern: /^\/api\/transaksi\/keluar$/i,
    method: 'POST',
    describe: () => 'Menyelesaikan transaksi parkir keluar',
    tabel: 'transaksi_parkir'
  },
  {
    pattern: /^\/api\/tarif(?:$|\/|\/\d+)/i,
    method: 'POST',
    describe: () => 'Menambahkan tarif parkir',
    tabel: 'tarif_parkir'
  },
  {
    pattern: /^\/api\/tarif(?:$|\/|\/\d+)/i,
    method: 'PUT',
    describe: () => 'Mengubah tarif parkir',
    tabel: 'tarif_parkir'
  },
  {
    pattern: /^\/api\/area-parkir(?:$|\/|\/\d+)/i,
    method: 'POST',
    describe: () => 'Menambahkan area parkir',
    tabel: 'area_parkir'
  },
  {
    pattern: /^\/api\/area-parkir(?:$|\/|\/\d+)/i,
    method: 'PUT',
    describe: () => 'Mengubah area parkir',
    tabel: 'area_parkir'
  },
  {
    pattern: /^\/api\/kendaraan(?:$|\/|\/\d+)/i,
    method: 'DELETE',
    describe: () => 'Menghapus data kendaraan',
    tabel: 'kendaraan'
  },
  {
    pattern: /^\/api\/auth\/login$/i,
    method: 'POST',
    describe: () => 'Login ke sistem',
    tabel: 'users',
    allowWithoutUser: true
  },
  {
    pattern: /^\/api\/kendaraan(?:$|\/|\/\d+)/i,
    method: 'POST',
    describe: () => 'Menambahkan data kendaraan',
    tabel: 'kendaraan'
  },
  {
    pattern: /^\/api\/kendaraan(?:$|\/|\/\d+)/i,
    method: 'PUT',
    describe: () => 'Mengubah data kendaraan',
    tabel: 'kendaraan'
  }
];

const findMapping = (method, originalUrl) => {
  for (const rule of mappingRules) {
    if (rule.method && rule.method.toUpperCase() !== method.toUpperCase()) continue;
    if (rule.pattern.test(originalUrl)) return rule;
  }
  return null;
};

const logActivity = async (req, res, next) => {
  // Run after response finished so we can inspect result status
  res.on('finish', async () => {
    try {
      if (!['POST', 'PUT', 'DELETE'].includes(req.method.toUpperCase())) return;

      const originalUrl = req.originalUrl || req.url || '';
      const rule = findMapping(req.method, originalUrl);

      // Check if this endpoint allows logging without user (e.g., login)
      const allowNoAuth = rule && rule.allowWithoutUser === true;
      if (!req.user && !allowNoAuth) return;

      const user = req.user || {};
      const userId = user.userId || user.id || null;

      // Allow controllers to pass extra info via res.locals.logInfo = { tabel, id }
      const logInfo = res.locals && res.locals.logInfo ? res.locals.logInfo : {};

      let aktivitas = '';
      let tabel = logInfo.tabel || (rule ? rule.tabel : null);
      let id_record = logInfo.id || null;

      if (rule && typeof rule.describe === 'function') {
        aktivitas = rule.describe(user, req, res);
      } else {
        // Fallback readable description (tanpa role prefix)
        const verb = methodVerb(req.method);
        aktivitas = `${verb.charAt(0).toUpperCase() + verb.slice(1)} ${originalUrl}`;
      }

      // Try to extract numeric id from URL if not provided via res.locals
      if (!id_record) {
        const idMatch = originalUrl.match(/\/(\d+)(?:\/|$)/);
        if (idMatch) id_record = parseInt(idMatch[1], 10);
      }

      const query = 'INSERT INTO log_aktivitas (user_id, aktivitas, tabel_terkait, id_record) VALUES (?, ?, ?, ?)';
      await pool.execute(query, [userId, aktivitas, tabel, id_record]);
    } catch (error) {
      console.error('Error logging activity:', error);
    }
  });

  next();
};

module.exports = logActivity;
