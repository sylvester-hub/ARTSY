import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPassword,
  isAdmin,
  isValidEmail,
  isValidUsername,
  registerUser,
  sanitizeInput,
  toggleFavoriteArtwork,
  updateUserProfile,
  type UserProfile
} from './auth';

test('sanitizeInput strips HTML tags, script injection, and truncates text', () => {
  const dirty = '<script>alert("xss")</script><b>سلام</b> هنر!';
  const clean = sanitizeInput(dirty);
  assert.equal(clean, 'alert("xss")سلام هنر!');

  const truncated = sanitizeInput('abcdefghijk', 5);
  assert.equal(truncated, 'abcde');
});

test('email and username validation enforce strict formatting', () => {
  assert.equal(isValidEmail('user@artsy.ir'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail(''), false);

  assert.equal(isValidUsername('ali_reza'), true);
  assert.equal(isValidUsername('هنرمند_جوان'), true);
  assert.equal(isValidUsername('ab'), false); // too short
  assert.equal(isValidUsername('---'), false); // purely special
});

test('hashPassword produces consistent SHA-256 hex string', async () => {
  const h1 = await hashPassword('secret123');
  const h2 = await hashPassword('secret123');
  const h3 = await hashPassword('different');

  assert.equal(typeof h1, 'string');
  assert.equal(h1.length, 64);
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
});

test('isAdmin strictly separates regular users from admin', () => {
  assert.equal(isAdmin(null), false);
  assert.equal(
    isAdmin({
      id: 'u1',
      email: 'user@artsy.ir',
      username: 'user1',
      displayName: 'User 1',
      role: 'user',
      avatar: '',
      bio: '',
      createdAt: '',
      favorites: []
    }),
    false
  );
  assert.equal(
    isAdmin({
      id: 'a1',
      email: 'admin@artsy.ir',
      username: 'admin',
      displayName: 'مدیر آرت‌زی',
      role: 'admin',
      avatar: '',
      bio: '',
      createdAt: '',
      favorites: []
    }),
    true
  );
});
