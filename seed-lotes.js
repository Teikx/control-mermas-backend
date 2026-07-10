const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function seed() {
  // 1. Leer y parsear el archivo .env del Backend
  const envPath = path.join(__dirname, '.env');
  const env = {};
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        let key = match[1];
        let value = match[2] ? match[2].trim() : '';
        if (value.startsWith('"') && value.endsWith('"')) {
          value = value.substring(1, value.length - 1);
        }
        env[key] = value;
      }
    }
  }

  // Configuración de conexión de base de datos
  const host = env.DB_HOST || 'localhost';
  const sslEnv = env.DB_SSL;
  const useSsl = sslEnv === 'true' || (sslEnv !== 'false' && host !== 'localhost' && host !== '127.0.0.1');

  const connectionConfig = {
    host,
    port: parseInt(env.DB_PORT || '3306', 10),
    user: env.DB_USERNAME || 'root',
    password: env.DB_PASSWORD || '1234',
    database: env.DB_DATABASE || 'control_mermas',
    ssl: useSsl ? { rejectUnauthorized: false } : undefined,
  };

  console.log(`Conectando a la base de datos ${connectionConfig.database} en ${connectionConfig.host}:${connectionConfig.port}...`);
  
  let connection;
  try {
    connection = await mysql.createConnection(connectionConfig);
  } catch (error) {
    console.error('Error de conexión a la base de datos:', error.message);
    process.exit(1);
  }

  try {
    // 2. Asegurarse de que exista al menos un producto para asociar los lotes
    let [rows] = await connection.query('SELECT id FROM productos LIMIT 1');
    let productoId;

    if (rows.length === 0) {
      console.log('No se encontraron productos. Insertando un producto de prueba...');
      const [insertResult] = await connection.query(
        "INSERT INTO productos (nombre, alerta_dias_previos, alerta_frecuencia, alerta_al_vencer) VALUES (?, ?, ?, ?)",
        ['Leche Entera 1L', 7, 'DIARIA', 1]
      );
      productoId = insertResult.insertId;
      console.log(`Producto de prueba insertado con ID: ${productoId}`);
    } else {
      productoId = rows[0].id;
      console.log(`Usando producto existente con ID: ${productoId}`);
    }

    // 3. Generar 5000 lotes en estado ACTIVO con diferentes fechas de vencimiento
    console.log('Generando datos para 5000 lotes...');
    const values = [];
    const totalRecords = 5000;
    const today = new Date();

    for (let i = 0; i < totalRecords; i++) {
      // Cantidad inicial entre 10 y 150
      const cantidadInicial = Math.floor(Math.random() * 141) + 10;
      
      // Fecha de vencimiento dispersa:
      // Algunos vencidos (hace entre 1 y 10 días) -> 20% de probabilidad
      // Algunos en riesgo (vencen en los próximos 1 a 7 días) -> 40% de probabilidad
      // Algunos seguros (vencen en más de 8 días) -> 40% de probabilidad
      const rand = Math.random();
      let daysOffset;
      if (rand < 0.2) {
        daysOffset = -Math.floor(Math.random() * 10) - 1; // -1 a -10 días
      } else if (rand < 0.6) {
        daysOffset = Math.floor(Math.random() * 7) + 1;  // 1 a 7 días
      } else {
        daysOffset = Math.floor(Math.random() * 15) + 8; // 8 a 22 días
      }

      const expiryDate = new Date();
      expiryDate.setDate(today.getDate() + daysOffset);
      const fechaVencimientoStr = expiryDate.toISOString().split('T')[0];

      values.push([
        productoId,
        cantidadInicial,
        cantidadInicial, // cantidad_actual = cantidad_inicial al crearse
        fechaVencimientoStr,
        'ACTIVO' // estado ACTIVO
      ]);
    }

    // 4. Insertar los lotes en bloques (chunks) para evitar sobrecargar la base de datos
    console.log('Insertando lotes en la base de datos...');
    const chunkSize = 1000;
    for (let i = 0; i < values.length; i += chunkSize) {
      const chunk = values.slice(i, i + chunkSize);
      await connection.query(
        'INSERT INTO lotes_inventario (producto_id, cantidad_inicial, cantidad_actual, fecha_vencimiento, estado) VALUES ?',
        [chunk]
      );
      console.log(`Lotes insertados: ${i + chunk.length} / ${totalRecords}`);
    }

    console.log('¡Seeding completado con éxito!');

  } catch (error) {
    console.error('Ocurrió un error al insertar los lotes:', error);
  } finally {
    await connection.end();
    console.log('Conexión de base de datos cerrada.');
  }
}

seed();
