const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function createAdminUser() {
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
    // 2. Verificar si el usuario ya existe
    const email = 'teik4825@gmail.com';
    const [rows] = await connection.query('SELECT id FROM usuarios WHERE email = ?', [email]);

    if (rows.length > 0) {
      console.log(`El usuario con el email ${email} ya existe en la base de datos.`);
    } else {
      // 3. Insertar el nuevo usuario
      const nombre = 'Camilo';
      const passwordHash = '$2b$10$BPrG7yBIuHz2mFGIlUrd2uzhyba6zKZFTum1x8mv8U2kvIApLsMTO';
      
      console.log(`Insertando usuario '${nombre}' (${email})...`);
      await connection.query(
        'INSERT INTO usuarios (nombre, email, password_hash) VALUES (?, ?, ?)',
        [nombre, email, passwordHash]
      );
      console.log('¡Usuario creado con éxito!');
    }
  } catch (error) {
    console.error('Ocurrió un error al crear el usuario:', error);
  } finally {
    await connection.end();
    console.log('Conexión de base de datos cerrada.');
  }
}

createAdminUser();
