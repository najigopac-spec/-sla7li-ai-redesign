
import { createHash, randomBytes } from 'node:crypto';

/**
 * إنشاء رابط سري للزبون.
 * نخزن Hash فقط في قاعدة البيانات.
 */
export function createCustomerChatToken() {
  const token = randomBytes(32).toString('base64url');

  const tokenHash = createHash('sha256')
    .update(token)
    .digest('hex');

  return {
    token,
    tokenHash,
  };
}

/**
 * التحقق من الرابط السري.
 */
export function hashCustomerChatToken(token: string) {
  if (
    typeof token !== 'string' ||
    !/^[A-Za-z0-9_-]{43}$/.test(token)
  ) {
    return null;
  }

  return createHash('sha256')
    .update(token)
    .digest('hex');
}
