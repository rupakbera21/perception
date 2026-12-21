import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const source = readFileSync(new URL('../docs/cosmos.js', import.meta.url), 'utf8');
function phone({ sensor = {}, touch = true, secure = true, reduce = false } = {}) {
  const window = Object.assign(new EventTarget(), { DeviceOrientationEvent: sensor, isSecureContext: secure });
  const document = Object.assign(new EventTarget(), { hidden: false });
  const reduced = Object.assign(new EventTarget(), { matches: reduce });
  const orientation = { angle: 0 };
  const motion = runInNewContext(source + '\nskyMotion()', {
    window, document, screen: { orientation }, studioLighting: '',
    navigator: { maxTouchPoints: touch ? 5 : 0 },
    matchMedia: q => q.includes('reduced-motion') ? reduced : { matches: touch }
  });
  function sample(beta, gamma, dt = 0.1) {
    window.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta, gamma }));
    motion.tick(dt);
    return [motion.x, motion.y];
  }
  return { motion, sample, orientation, document, reduced };
}

test('rest, tremor, smooth response, recenter and screen rotation', async () => {
  const { motion, sample, orientation } = phone();
  await motion.start();
  assert.deepEqual(sample(null, 0), [0, 0]);
  assert.deepEqual(sample(48, -7), [0, 0]);
  assert.deepEqual(sample(48.2, -7.2), [0, 0]);
  const [x, y] = sample(60, 8);
  assert.ok(x > 0 && x < 1 && y > 0 && y < 1);
  assert.ok(sample(60, 8)[0] > x);
  for (let i = 0; i < 15; i++) sample(48, -7);
  assert.ok(Math.hypot(motion.x, motion.y) < .001);
  for (const angle of [90, 180, 270, 0]) {
    orientation.angle = angle;
    assert.deepEqual(sample(0, 0), [0, 0]);
    const a = angle * Math.PI / 180;
    assert.ok(sample(15 * Math.sin(a), 15 * Math.cos(a))[0] > 0);
    assert.ok(sample(-15 * Math.cos(a), 15 * Math.sin(a))[1] < 0);
  }
});

test('upright, wraparound and frame-rate independent damping', async () => {
  const { motion, sample } = phone();
  await motion.start();
  sample(89, 0);
  assert.ok(sample(91, 0)[1] > 0);
  motion.stop();
  await motion.start();
  sample(179, 0);
  assert.ok(Math.abs(sample(-179, 0)[1]) < .05);
  async function result(fps) {
    const f = phone();
    await f.motion.start();
    f.sample(0, 0);
    for (let i = 0; i < fps / 2; i++) f.sample(0, 20, 1 / fps);
    return f.motion.x;
  }
  assert.ok(Math.abs(await result(30) - await result(120)) < 1e-10);
});

test('permission is requested once, including after replay or refusal', async () => {
  for (const answer of ['granted', 'denied', 'error']) {
    let calls = 0;
    const { motion, sample } = phone({ sensor: { async requestPermission() {
      calls++;
      if (answer === 'error') throw Error('Unavailable');
      return answer;
    } } });
    for (let i = 0; i < 2; i++) {
      await motion.start();
      assert.deepEqual(sample(30, 0), [0, 0]);
      assert.equal(sample(30, 15)[0] > 0, answer === 'granted');
      motion.stop();
      assert.deepEqual(sample(15, -15), [0, 0]);
    }
    assert.equal(calls, 1);
  }
});

test('unavailable sensors, desktop and reduced motion leave the view unchanged', async () => {
  for (const options of [{ sensor: null }, { touch: false }, { secure: false }, { reduce: true }]) {
    const { motion, sample } = phone(options);
    await motion.start();
    sample(32, 0);
    assert.deepEqual(sample(60, 30), [0, 0]);
  }
  const { motion, document, reduced, sample } = phone();
  await motion.start();
  for (const [obj, field, event] of [[document, 'hidden', 'visibilitychange'], [reduced, 'matches', 'change']]) {
    sample(20, 0);
    assert.ok(sample(20, -15)[0] < 0);
    obj[field] = true;
    obj.dispatchEvent(new Event(event));
    assert.deepEqual(sample(40, 1), [0, 0]);
    assert.deepEqual(sample(60, 15), [0, 0]);
    obj[field] = false;
    obj.dispatchEvent(new Event(event));
    assert.deepEqual(sample(30, 5), [0, 0]);
  }
});
