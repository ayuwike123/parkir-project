const mysql = require('mysql2/promise');
const fs = require('fs').promises;

async function updateSchema() {
  let connection;

  try {
    // Buat koneksi database
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '', // Sesuaikan dengan password MySQL Anda
      database: 'db_parkir'
    });

    console.log('🔄 Updating database schema...');

    // Ubah column kendaraan_id menjadi nullable
    await connection.execute(`
      ALTER TABLE transaksi_parkir
      MODIFY COLUMN kendaraan_id INT NULL
    `);
    console.log('   ✅ Modified kendaraan_id column to allow NULL');

    // Add new constraint with ON DELETE SET NULL
    await connection.execute(`
      ALTER TABLE transaksi_parkir
      ADD CONSTRAINT fk_transaksi_kendaraan
      FOREIGN KEY (kendaraan_id) REFERENCES kendaraan(id)
      ON DELETE SET NULL
    `);

    console.log('✅ Database schema updated successfully!');
    console.log('   Kendaraan sekarang bisa dihapus meskipun sudah pernah diparkir.');

  } catch (error) {
    console.error('❌ Error updating schema:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

updateSchema();