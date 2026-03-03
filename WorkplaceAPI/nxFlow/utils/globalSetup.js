// globalSetup.js (ES module compatible)
import fs from 'fs';
import path from 'path';
import url from 'url';

const __dirname = url.fileURLToPath(new URL('.', import.meta.url));

function loadEnvironment(envName) {
  const envFolder = path.resolve(__dirname, '../environments');
  const envPath = path.join(envFolder, `${envName}.env.json`);

  if (!fs.existsSync(envPath)) {
    throw new Error(`Environment file not found: ${envPath}`);
  }

  console.log(`Loading environment from: ${envPath}`);

  const envConfig = JSON.parse(fs.readFileSync(envPath, 'utf8'));
  Object.assign(process.env, envConfig);
}

// ES module export
export default async function globalSetup() {
  loadEnvironment('qa');
  loadEnvironment('qa_token');
}