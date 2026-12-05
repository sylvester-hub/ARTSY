import test from 'node:test';
import assert from 'node:assert/strict';
import { ARTISTS } from '../data/artists';
import { ARTWORKS } from '../data/artworks';
import { QUIZ_LEVELS } from '../data/quizzes';
import {
  evaluateQuiz,
  formatPersianTimer,
  generateJigsawEdges,
  getJigsawLevelConfig,
  isJigsawSolved,
  searchArtists,
  searchArtworks,
  toPersianDigits,
  unlockNextQuizLevel
} from './gameLogic';

test('searchArtworks matches Persian artwork titles, artists, and Arabic letter variants', () => {
  const byTitle = searchArtworks('شب پر ستاره', ARTWORKS);
  assert.equal(byTitle.length, 1);
  assert.equal(byTitle[0].id, 'starry_night');

  // Arabic ي / ك normalization
  const byVariant = searchArtworks('ون گوگ', ARTWORKS);
  assert.ok(byVariant.length >= 3);

  const empty = searchArtworks('   ', ARTWORKS);
  assert.equal(empty.length, 0);
});

test('generateJigsawEdges creates matching interlocking edges for adjacent pieces', () => {
  const rows = 4;
  const cols = 4;
  const edges = generateJigsawEdges(rows, cols);
  assert.equal(edges.length, 16);

  // Outer borders are flat (0)
  for (let c = 0; c < cols; c++) {
    assert.equal(edges[c].top, 0);
    assert.equal(edges[(rows - 1) * cols + c].bottom, 0);
  }
  for (let r = 0; r < rows; r++) {
    assert.equal(edges[r * cols].left, 0);
    assert.equal(edges[r * cols + (cols - 1)].right, 0);
  }

  // Adjacent interior edges cancel out to 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (c < cols - 1) {
        assert.equal(edges[idx].right + edges[idx + 1].left, 0);
        assert.notEqual(edges[idx].right, 0);
      }
      if (r < rows - 1) {
        assert.equal(edges[idx].bottom + edges[(r + 1) * cols + c].top, 0);
        assert.notEqual(edges[idx].bottom, 0);
      }
    }
  }
});

test('isJigsawSolved checks exact slot-to-piece matching', () => {
  assert.equal(isJigsawSolved({}, 9), false);
  assert.equal(
    isJigsawSolved({ 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8 }, 9),
    true
  );
  assert.equal(
    isJigsawSolved({ 0: 1, 1: 0, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8 }, 9),
    false
  );
});

test('jigsaw levels increase piece count progressively', () => {
  const l1 = getJigsawLevelConfig(1);
  const l3 = getJigsawLevelConfig(3);
  const l5 = getJigsawLevelConfig(5);
  assert.ok(l1.rows * l1.cols < l3.rows * l3.cols);
  assert.ok(l3.rows * l3.cols < l5.rows * l5.cols);
});

test('quiz evaluation and progressive level unlocking work accurately', () => {
  const lvl1 = QUIZ_LEVELS[0];
  const allCorrect: Record<number, number> = {};
  lvl1.questions.forEach((q, idx) => {
    allCorrect[idx] = q.correctIndex;
  });

  const passRes = evaluateQuiz(lvl1.questions, allCorrect, lvl1.passScore);
  assert.equal(passRes.passed, true);
  assert.equal(passRes.correctCount, lvl1.questions.length);

  assert.equal(unlockNextQuizLevel(1, 1, true), 2);
  assert.equal(unlockNextQuizLevel(1, 1, false), 1);
  assert.equal(unlockNextQuizLevel(4, 4, true), 4);
});

test('Persian digit and timer formatters format cleanly', () => {
  assert.equal(toPersianDigits(45), '۴۵');
  assert.equal(formatPersianTimer(45), '۰۰:۴۵');
  assert.equal(formatPersianTimer(125), '۰۲:۰۵');
});

test('all artworks link to a valid artist profile and all 13 requested artists exist with works', () => {
  const artistIds = new Set(ARTISTS.map((a) => a.id));
  for (const art of ARTWORKS) {
    assert.ok(artistIds.has(art.artistId), `Missing artist profile for ${art.id} (${art.artistId})`);
  }

  const requiredIds = [
    'rubens',
    'rembrandt',
    'delacroix',
    'giacometti',
    'giotto',
    'bernini',
    'botticelli',
    'masaccio',
    'kollwitz',
    'monet',
    'kahlo',
    'millet',
    'courbet'
  ];

  for (const id of requiredIds) {
    const artist = ARTISTS.find((a) => a.id === id);
    assert.ok(artist, `Expected artist ${id} to exist`);
    assert.ok(artist.biography.length >= 2, `Expected biography for ${id}`);
    assert.ok(artist.works.length >= 2, `Expected notable works for ${id}`);
  }
});

test('searchArtists matches Persian and English artist queries accurately', () => {
  const kahloRes = searchArtists('فریدا کالو', ARTISTS);
  assert.equal(kahloRes.length, 1);
  assert.equal(kahloRes[0].id, 'kahlo');

  const rembrandtRes = searchArtists('Rembrandt', ARTISTS);
  assert.equal(rembrandtRes.length, 1);
  assert.equal(rembrandtRes[0].id, 'rembrandt');
});

test('expanded featured and history artwork lists reference valid artworks', async () => {
  const { FEATURED_IDS, HISTORY_IDS, getArtworkCardPosition } = await import('../data/artworks');
  const { getNotableWorkCardPosition } = await import('../data/artists');
  const artworkIds = new Set(ARTWORKS.map((a) => a.id));
  assert.ok(FEATURED_IDS.length >= 8);
  assert.ok(HISTORY_IDS.length >= 9);
  for (const id of [...FEATURED_IDS, ...HISTORY_IDS]) {
    assert.ok(artworkIds.has(id), `Expected artwork ${id} to exist in ARTWORKS`);
  }
  assert.equal(getArtworkCardPosition('mona_lisa'), '50% 24%');
  assert.equal(getArtworkCardPosition('unknown_id'), '50% 50%');
  assert.equal(getNotableWorkCardPosition('br-apollo'), '54% 26%');
});

test('Surrealism movement, artists, and artworks are complete and cross-linked', async () => {
  const { SURREALISM_MOVEMENT } = await import('../data/movements');
  assert.ok(SURREALISM_MOVEMENT.title.includes('سوررئالیسم'));
  assert.ok(SURREALISM_MOVEMENT.history.length >= 2);
  assert.ok(SURREALISM_MOVEMENT.characteristics.length >= 3);

  const surrealistArtists = ['dali', 'magritte', 'ernst', 'miro', 'carrington'];
  for (const id of surrealistArtists) {
    const artist = ARTISTS.find((a) => a.id === id);
    assert.ok(artist, `Expected Surrealist artist ${id}`);
    assert.ok(artist.movement.includes('سوررئالیسم'));
    assert.ok(artist.biography.length >= 2);
    assert.ok(artist.works.length >= 2);
  }

  const surrealistArtworks = [
    'persistence_of_memory',
    'son_of_man',
    'treachery_of_images',
    'golconda',
    'elephant_celebes',
    'tilled_field',
    'inn_dawn_horse'
  ];
  for (const artId of surrealistArtworks) {
    const art = ARTWORKS.find((a) => a.id === artId);
    assert.ok(art, `Expected Surrealist artwork ${artId}`);
    assert.ok(art.movement.includes('سوررئالیسم'));
    assert.ok(art.paragraphs.length >= 2);
    assert.equal(art.crops.length, 3);
  }
});

test('Impressionist backgrounds configure 2-minute rotation and harmonized translucent frame tints', async () => {
  const {
    BACKGROUND_ROTATION_INTERVAL_MS,
    IMPRESSIONIST_BACKGROUNDS,
    getNextBackgroundIndex
  } = await import('../data/backgrounds');
  assert.equal(BACKGROUND_ROTATION_INTERVAL_MS, 2 * 60 * 1000);
  assert.ok(IMPRESSIONIST_BACKGROUNDS.length >= 4);
  for (const bg of IMPRESSIONIST_BACKGROUNDS) {
    assert.ok(bg.image.startsWith('/assets/backgrounds/'));
    assert.ok(bg.frameBg.startsWith('rgba('));
    assert.ok(bg.frameBorder.startsWith('rgba('));
  }
  assert.equal(getNextBackgroundIndex(0, IMPRESSIONIST_BACKGROUNDS.length), 1);
  assert.equal(
    getNextBackgroundIndex(IMPRESSIONIST_BACKGROUNDS.length - 1, IMPRESSIONIST_BACKGROUNDS.length),
    0
  );
});
