import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '4000', 10),
  siteName: process.env.SITE_NAME || 'Oottu',
  siteUrl: (process.env.SITE_URL || 'https://oottu.online').replace(/\/+$/, ''),
  defaultTimezone: process.env.DEFAULT_TIMEZONE || 'Asia/Kolkata',
  corsOrigins: (
    process.env.CORS_ORIGINS ||
    'https://oottu.online,https://www.oottu.online,http://localhost:8088,http://localhost:3000'
  )
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  jwtSecret:
    process.env.JWT_SECRET ||
    'dev_only_replace_with_64_char_random_hex_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'annamap_session',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  googleCallbackUrl:
    process.env.GOOGLE_CALLBACK_URL ||
    'https://oottu.online/api/v1/auth/google/callback',
  uploadDriver: process.env.UPLOAD_STORAGE_DRIVER || 'local',
  uploadLocalDir: process.env.UPLOAD_LOCAL_DIR || './uploads',
  uploadMaxSizeMb: parseInt(process.env.UPLOAD_MAX_FILE_SIZE_MB || '2', 10),
  uploadPublicBaseUrl: process.env.UPLOAD_PUBLIC_BASE_URL || '/api/v1/uploads',
  s3Endpoint: process.env.S3_ENDPOINT || '',
  s3Region: process.env.S3_REGION || 'auto',
  s3Bucket: process.env.S3_BUCKET || '',
  s3AccessKeyId: process.env.S3_ACCESS_KEY_ID || '',
  s3SecretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
  s3PublicUrl: process.env.S3_PUBLIC_URL || '',
  throttleTtlSeconds: parseInt(process.env.THROTTLE_TTL_SECONDS || '60', 10),
  throttleLimit: parseInt(process.env.THROTTLE_LIMIT || '120', 10),
}));
