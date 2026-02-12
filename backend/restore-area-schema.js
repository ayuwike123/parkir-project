const mysql = require('mysql2/promise');

async function restoreAreaSchema() {
  let connection;

  try {
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'db_parkir'
    });

    console.log('🔄 Restoring jenis_kendaraan_id to area_parkir...');

    // Check if jenis_kendaraan_id column exists
    const [columns] = await connection.execute(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'area_parkir' 
      AND COLUMN_NAME = 'jenis_kendaraan_id'
    `);

    if (columns.length === 0) {
      // Add jenis_kendaraan_id column
      await connection.execute(`
        ALTER TABLE area_parkir
        ADD COLUMN jenis_kendaraan_id INT NULL
      `);
      console.log('   ✅ Added jenis_kendaraan_id column');

      // Add foreign key constraint
      await connection.execute(`
        ALTER TABLE area_parkir
        ADD CONSTRAINT fk_area_jenis_kendaraan
        FOREIGN KEY (jenis_kendaraan_id) REFERENCES jenis_kendaraan(id)
      `);
      console.log('   ✅ Added foreign key constraint');
    } else {
      console.log('   ℹ️  jenis_kendaraan_id column already exists');
    }

    console.log('✅ Area schema restored successfully!');

  } catch (error) {
    console.error('❌ Error restoring schema:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

restoreAreaSchema();
