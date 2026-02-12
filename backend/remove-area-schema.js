const mysql = require('mysql2/promise');

async function removeAreaSchema() {
  let connection;

  try {
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'db_parkir'
    });

    console.log('🔄 Removing jenis_kendaraan_id from area_parkir...');

    // Check if jenis_kendaraan_id column exists
    const [columns] = await connection.execute(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'area_parkir' 
      AND COLUMN_NAME = 'jenis_kendaraan_id'
    `);

    if (columns.length > 0) {
      // Drop foreign key constraint first
      await connection.execute(`
        ALTER TABLE area_parkir
        DROP FOREIGN KEY fk_area_jenis_kendaraan
      `);
      console.log('   ✅ Dropped foreign key constraint');

      // Drop column
      await connection.execute(`
        ALTER TABLE area_parkir
        DROP COLUMN jenis_kendaraan_id
      `);
      console.log('   ✅ Dropped jenis_kendaraan_id column');
    } else {
      console.log('   ℹ️  jenis_kendaraan_id column does not exist');
    }

    console.log('✅ Area schema cleaned successfully!');

  } catch (error) {
    console.error('❌ Error removing schema:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

removeAreaSchema();
