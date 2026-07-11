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

  console.log(`[Seeder] Conectando a la base de datos ${connectionConfig.database} en ${connectionConfig.host}:${connectionConfig.port}...`);
  
  let connection;
  try {
    connection = await mysql.createConnection(connectionConfig);
  } catch (error) {
    console.error('[Seeder] Error de conexión a la base de datos:', error.message);
    process.exit(1);
  }

  try {
    // Definir los 10 productos (5 especificados por el usuario + 5 productos adicionales activos)
    const targetProducts = [
      {
        nombre: 'Yogurt',
        imagen_url: 'https://media.falabella.com/tottusPE/43555326_1/w=1500,h=1500,fit=cover',
        alerta_dias_previos: 5,
        alerta_frecuencia: 'DIARIA',
        alerta_al_vencer: 1
      },
      {
        nombre: 'Galleta Oreo',
        imagen_url: 'https://media.falabella.com/tottusPE/43331113_6/w=1500,h=1500,fit=cover',
        alerta_dias_previos: 7,
        alerta_frecuencia: 'UNICA',
        alerta_al_vencer: 1
      },
      {
        nombre: 'Galleta Ritz',
        imagen_url: 'https://corporacionliderperu.com/52019-large_default/ritz-galletas-x-120-gr-six-pack.jpg',
        alerta_dias_previos: 7,
        alerta_frecuencia: 'UNICA',
        alerta_al_vencer: 1
      },
      {
        nombre: 'Galleta morochas',
        imagen_url: 'https://grandcentral.pe/wp-content/uploads/2025/09/GCG086-M1.jpg',
        alerta_dias_previos: 7,
        alerta_frecuencia: 'UNICA',
        alerta_al_vencer: 1
      },
      {
        nombre: 'Battimix',
        imagen_url: 'https://plazavea.vteximg.com.br/arquivos/ids/34760944-418-418/20295425.jpg',
        alerta_dias_previos: 5,
        alerta_frecuencia: 'DIARIA',
        alerta_al_vencer: 1
      },
      {
        nombre: 'Leche Entera 1L',
        imagen_url: 'https://plazavea.vteximg.com.br/arquivos/ids/28131379-418-418/20067341.jpg',
        alerta_dias_previos: 5,
        alerta_frecuencia: 'DIARIA',
        alerta_al_vencer: 1
      },
      {
        nombre: 'Coca Cola 1.5L',
        imagen_url: 'https://plazavea.vteximg.com.br/arquivos/ids/565780-418-418/173909.jpg',
        alerta_dias_previos: 15,
        alerta_frecuencia: 'UNICA',
        alerta_al_vencer: 1
      },
      {
        nombre: 'Chocolate Sublime',
        imagen_url: 'https://plazavea.vteximg.com.br/arquivos/ids/173872-418-418/8879.jpg',
        alerta_dias_previos: 10,
        alerta_frecuencia: 'UNICA',
        alerta_al_vencer: 1
      },
      {
        nombre: 'Papas Lay\'s Clásicas',
        imagen_url: 'https://plazavea.vteximg.com.br/arquivos/ids/25442805-418-418/143527.jpg',
        alerta_dias_previos: 8,
        alerta_frecuencia: 'UNICA',
        alerta_al_vencer: 1
      },
      {
        nombre: 'Atún en trozos Campomar',
        imagen_url: 'https://plazavea.vteximg.com.br/arquivos/ids/26359526-418-418/20227181.jpg',
        alerta_dias_previos: 30,
        alerta_frecuencia: 'UNICA',
        alerta_al_vencer: 1
      }
    ];

    // 2. Verificar qué productos existen actualmente
    const [existingProducts] = await connection.query('SELECT id, nombre FROM productos');
    const existingNamesMap = new Map(existingProducts.map(p => [p.nombre.toLowerCase(), p.id]));

    let insertedAnyProduct = false;

    // Insertar los productos faltantes
    for (const prod of targetProducts) {
      if (!existingNamesMap.has(prod.nombre.toLowerCase())) {
        console.log(`[Seeder] Insertando producto: ${prod.nombre}...`);
        const [insertResult] = await connection.query(
          'INSERT INTO productos (nombre, imagen_url, alerta_dias_previos, alerta_frecuencia, alerta_al_vencer) VALUES (?, ?, ?, ?, ?)',
          [prod.nombre, prod.imagen_url, prod.alerta_dias_previos, prod.alerta_frecuencia, prod.alerta_al_vencer]
        );
        existingNamesMap.set(prod.nombre.toLowerCase(), insertResult.insertId);
        insertedAnyProduct = true;
      } else {
        console.log(`[Seeder] El producto '${prod.nombre}' ya existe con ID: ${existingNamesMap.get(prod.nombre.toLowerCase())}`);
      }
    }

    // 3. Verificar si ya existen lotes
    const [lotesResult] = await connection.query('SELECT COUNT(*) as count FROM lotes_inventario');
    const totalLotes = lotesResult[0].count;
    console.log(`[Seeder] Cantidad actual de lotes en la base de datos: ${totalLotes}`);

    // Si insertamos nuevos productos, o si no hay lotes en absoluto, o si hay menos de 50 lotes (indicador de que falta data de prueba), insertamos 300 lotes
    if (insertedAnyProduct || totalLotes < 50) {
      console.log('[Seeder] Generando e insertando 300 lotes...');
      
      const productIds = Array.from(existingNamesMap.values());
      const values = [];
      const today = new Date();

      for (let i = 0; i < 300; i++) {
        const randomProductId = productIds[Math.floor(Math.random() * productIds.length)];
        
        // Cantidad inicial entre 10 y 120
        const cantidadInicial = Math.floor(Math.random() * 111) + 10;
        // Cantidad actual: entre 5 y la cantidad inicial (para que tengan stock y estén activos)
        const cantidadActual = Math.floor(Math.random() * (cantidadInicial - 4)) + 5;

        // Fecha de vencimiento desde la semana pasada (hoy - 7 días hasta hoy + 60 días)
        const daysOffset = Math.floor(Math.random() * 68) - 7;
        const expiryDate = new Date();
        expiryDate.setDate(today.getDate() + daysOffset);
        const fechaVencimientoStr = expiryDate.toISOString().split('T')[0];

        values.push([
          randomProductId,
          cantidadInicial,
          cantidadActual,
          fechaVencimientoStr,
          'ACTIVO'
        ]);
      }

      // Insertar lotes en bloques para mejor rendimiento
      const chunkSize = 100;
      for (let i = 0; i < values.length; i += chunkSize) {
        const chunk = values.slice(i, i + chunkSize);
        await connection.query(
          'INSERT INTO lotes_inventario (producto_id, cantidad_inicial, cantidad_actual, fecha_vencimiento, estado) VALUES ?',
          [chunk]
        );
      }
      console.log(`[Seeder] Se insertaron 300 lotes exitosamente.`);
    } else {
      console.log('[Seeder] Saltando la inserción de lotes porque ya existen suficientes lotes.');
    }

    console.log('[Seeder] ¡Proceso de seeding finalizado con éxito!');
  } catch (error) {
    console.error('[Seeder] Ocurrió un error en el seeding:', error);
  } finally {
    await connection.end();
    console.log('[Seeder] Conexión de base de datos cerrada.');
  }
}

seed();
