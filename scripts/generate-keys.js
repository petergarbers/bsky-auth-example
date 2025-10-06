#!/usr/bin/env node

/**
 * Generates ES256 (P-256) key pair for OAuth authentication
 * Creates JWKS and updates environment configuration
 */

import { generateKeyPairSync } from 'crypto';
import { writeFileSync, existsSync, readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = resolve(__dirname, '..');

console.log('🔐 Generating ES256 (P-256) key pair for OAuth...\n');

// Generate ES256 key pair
const { publicKey, privateKey } = generateKeyPairSync('ec', {
  namedCurve: 'P-256',
  publicKeyEncoding: {
    type: 'spki',
    format: 'pem'
  },
  privateKeyEncoding: {
    type: 'pkcs8',
    format: 'pem'
  }
});

// Export public key as JWK
const publicKeyJwk = {
  kty: 'EC',
  crv: 'P-256',
  use: 'sig',
  alg: 'ES256',
  kid: generateKeyId(),
};

// Convert PEM to JWK components
const publicKeyDer = Buffer.from(
  publicKey
    .replace('-----BEGIN PUBLIC KEY-----', '')
    .replace('-----END PUBLIC KEY-----', '')
    .replace(/\s/g, ''),
  'base64'
);

// Extract x and y coordinates from the DER encoded public key
// Skip the DER header (first 26 bytes for P-256)
const uncompressedKey = publicKeyDer.slice(26);
const x = uncompressedKey.slice(1, 33); // Skip the 0x04 prefix byte
const y = uncompressedKey.slice(33, 65);

publicKeyJwk.x = base64UrlEncode(x);
publicKeyJwk.y = base64UrlEncode(y);

// Create JWKS
const jwks = {
  keys: [publicKeyJwk]
};

// Create JWKS file in static directory
const staticDir = resolve(projectRoot, 'static');
const jwksPath = resolve(staticDir, 'jwks.json');
writeFileSync(jwksPath, JSON.stringify(jwks, null, 2));
console.log('✅ Created /static/jwks.json');

// Create client metadata file
const clientMetadata = {
  client_id: 'http://localhost:5173/client-metadata.json',
  client_name: 'Bluesky Login App',
  client_uri: 'http://localhost:5173',
  redirect_uris: [
    'http://localhost:5173/oauth/callback'
  ],
  scope: 'atproto transition:generic',
  grant_types: ['authorization_code', 'refresh_token'],
  response_types: ['code'],
  token_endpoint_auth_method: 'private_key_jwt',
  jwks_uri: 'http://localhost:5173/jwks.json',
  application_type: 'web',
  dpop_bound_access_tokens: true
};

const metadataPath = resolve(staticDir, 'client-metadata.json');
writeFileSync(metadataPath, JSON.stringify(clientMetadata, null, 2));
console.log('✅ Created /static/client-metadata.json');

// Update .env file with private key
const envPath = resolve(projectRoot, '.env');
let envContent = '';

if (existsSync(envPath)) {
  envContent = readFileSync(envPath, 'utf8');
}

// Encode private key for environment variable (replace newlines with \n)
const privateKeyEncoded = privateKey.replace(/\n/g, '\\n');

// Check if OAUTH_PRIVATE_KEY already exists
if (envContent.includes('OAUTH_PRIVATE_KEY=')) {
  // Update existing key
  envContent = envContent.replace(
    /OAUTH_PRIVATE_KEY=.*/,
    `OAUTH_PRIVATE_KEY="${privateKeyEncoded}"`
  );
  console.log('✅ Updated OAUTH_PRIVATE_KEY in .env');
} else {
  // Add new key
  envContent += `\n# OAuth Private Key (ES256 - P-256)\nOAUTH_PRIVATE_KEY="${privateKeyEncoded}"\n`;
  console.log('✅ Added OAUTH_PRIVATE_KEY to .env');
}

// Add key ID if not present
if (!envContent.includes('OAUTH_KEY_ID=')) {
  envContent += `OAUTH_KEY_ID="${publicKeyJwk.kid}"\n`;
  console.log('✅ Added OAUTH_KEY_ID to .env');
} else {
  envContent = envContent.replace(
    /OAUTH_KEY_ID=.*/,
    `OAUTH_KEY_ID="${publicKeyJwk.kid}"`
  );
  console.log('✅ Updated OAUTH_KEY_ID in .env');
}

writeFileSync(envPath, envContent);

console.log('\n🎉 OAuth key setup complete!\n');
console.log('📋 Summary:');
console.log('  - Private key stored in .env (OAUTH_PRIVATE_KEY)');
console.log('  - Key ID stored in .env (OAUTH_KEY_ID)');
console.log('  - Public key JWKS at /static/jwks.json');
console.log('  - Client metadata at /static/client-metadata.json');
console.log('\n⚠️  SECURITY: Keep your .env file secure and never commit it to git!\n');

// Helper function to generate a key ID
function generateKeyId() {
  return `key-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
}

// Helper function for base64url encoding
function base64UrlEncode(buffer) {
  return buffer
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}


