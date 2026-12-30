// Checks the actual config-driven catalog and asset contract (ROADMAP §4.4).
// Vite resolves the same TypeScript imports as the app; lazy scene components
// are never mounted, so this runs without a browser, WebGL or a test dependency.
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const publicDir = resolve(root, 'public');
const server = await createServer({
  root,
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom'
});

function uniqueIds(entries, context) {
  const ids = entries.map((entry) => entry.id);
  assert.ok(
    ids.every((id) => typeof id === 'string' && id.trim()),
    `${context}: missing ID`
  );
  assert.equal(new Set(ids).size, ids.length, `${context}: duplicate IDs`);
}

function asset(url, context) {
  assert.ok(url.startsWith('/assets/'), `${context}: expected a local /assets/ URL: ${url}`);
  // Cache versions and fragments belong to the URL, not the filename.
  const path = resolve(publicDir, `.${url.split(/[?#]/, 1)[0]}`);
  assert.ok(path.startsWith(publicDir + sep), `${context}: URL escapes public directory`);
  const file = statSync(path, { throwIfNoEntry: false });
  assert.ok(file?.isFile() && file.size > 0, `${context}: missing or empty asset ${url}`);
}

function timeline(frames, context) {
  assert.ok(frames.length > 0, `${context}: empty sky timeline`);
  uniqueIds(frames, context);
  for (const frame of frames) {
    asset(frame.url, `${context}/${frame.id}`);
    assert.ok(frame.lightRotation.every(Number.isFinite), `${context}: invalid light rotation`);
    assert.ok(
      Number.isFinite(frame.iblIntensity) && frame.iblIntensity >= 0,
      `${context}: invalid IBL intensity`
    );
  }
}

try {
  // The projected sunrise and the topic scene use different model versions.
  const { models, textures, tourTextures } = await server.ssrLoadModule(
    '/src/lessons/lesson06/config.ts'
  );
  for (const url of [...models, ...textures, ...tourTextures]) asset(url, 'Lesson 06 sunrise');

  const { LESSON_REGISTRY, getAllLessons, getLessonEntry } = await server.ssrLoadModule(
    '/src/lessons/registry.ts'
  );
  const lessons = getAllLessons();
  assert.ok(lessons.length >= 6, 'The six existing lessons must remain registered');
  uniqueIds(lessons, 'catalog');
  assert.equal(
    new Set(lessons.map((lesson) => lesson.slug)).size,
    lessons.length,
    'duplicate lesson slug'
  );
  for (let id = 1; id <= 6; id += 1) {
    assert.ok(getLessonEntry(String(id).padStart(2, '0')), `missing lesson ${id}`);
  }
  assert.equal(getLessonEntry('unregistered-lesson'), undefined);
  for (const lesson of lessons) {
    const label = `Lesson ${lesson.id}`;
    const entry = getLessonEntry(lesson.slug);
    assert.equal(
      entry,
      LESSON_REGISTRY[lesson.id],
      `${label}: entry must resolve through its route`
    );
    assert.equal(entry.config, lesson, `${label}: catalog and route use different configs`);
    assert.equal(entry.kind, lesson.kind, `${label}: renderer and config kind mismatch`);
    assert.ok(['available', 'coming-soon'].includes(lesson.status), `${label}: invalid status`);
    asset(lesson.thumbnail, label);
    const topics = lesson.content.topics;
    assert.ok(topics.length > 0, `${label}: no topic`);
    uniqueIds(topics, `${label} topics`);
    if (lesson.content.defaultTopicId) {
      assert.ok(
        topics.some((topic) => topic.id === lesson.content.defaultTopicId),
        `${label}: default topic missing`
      );
    }
    if (lesson.kind === 'scene') {
      uniqueIds(lesson.assets.models, `${label} models`);
      assert.ok(lesson.assets.models.length > 0, `${label}: no model`);
      for (const model of lesson.assets.models) asset(model.url, `${label} model ${model.id}`);
      timeline(lesson.assets.environment.skyTimeline, `${label} default timeline`);
    }
    for (const topic of topics) {
      const context = `${label}/${topic.id}`;
      assert.ok(topic.title.trim() && topic.summary.trim(), `${context}: missing teaching copy`);
      if (topic.skyTimeline) timeline(topic.skyTimeline, context);
      if (topic.tour) {
        assert.ok(topic.tour.length > 0, `${context}: empty tour`);
        uniqueIds(topic.tour, context);
      }
      if (topic.defaultStep !== undefined && lesson.kind === 'scene') {
        const count =
          topic.tour?.length ??
          topic.skyTimeline?.length ??
          lesson.assets.environment.skyTimeline.length;
        assert.ok(
          Number.isInteger(topic.defaultStep) &&
            topic.defaultStep >= 1 &&
            topic.defaultStep <= count,
          `${context}: default step outside timeline`
        );
      }
      if (lesson.kind === 'instrument') {
        assert.ok(topic.claims?.length > 0, `${context}: missing evidence-tagged claims`);
        assert.ok(
          topic.claims.every(
            (claim) =>
              claim.text.trim() && ['documented', 'interpretation', 'mixed'].includes(claim.status)
          ),
          `${context}: malformed evidence claim`
        );
      }
    }
    console.log(`check-lessons: ${label} ${lesson.status} — ${topics.length} topics OK`);
  }
} finally {
  await server.close();
}
