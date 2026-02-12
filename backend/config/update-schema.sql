-- Update foreign key constraint untuk tabel transaksi_parkir
-- Mengizinkan penghapusan kendaraan dengan mengatur kendaraan_id menjadi NULL

USE db_parkir;

ALTER TABLE transaksi_parkir DROP FOREIGN KEY transaksi_parkir_ibfk_1;

ALTER TABLE transaksi_parkir
ADD CONSTRAINT transaksi_parkir_ibfk_1
FOREIGN KEY (kendaraan_id) REFERENCES kendaraan(id)
ON DELETE SET NULL;