import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { setImmediate as flush } from 'node:timers/promises';

const read = file => readFileSync(new URL('../docs/' + file, import.meta.url), 'utf8');
const scene = read('scene.js');
const begin = scene.slice(scene.indexOf('function begin('), scene.indexOf("$('skip').onclick"));
const urls = ['audio/digitaldeath.mp3', 'audio/likeamelody.mp3', 'audio/loop.mp3'];

function player() {
  const requests = [], decoded = [], starts = [];
  const context = {
    performance, sceneNow:()=>performance.now(), document: { hidden: false }, motion: { start() {} },
    enter: { classList: { remove() {} } }, $: () => ({}), stage: -1, enabled: false,
    sound(on) { context.enabled = on; },
    fetch(url, { priority }) {
      return new Promise(resolve => requests.push({
        url, priority, stage: context.stage,
        finish(ok = true) {
          resolve({ ok, arrayBuffer: async () => new Uint8Array([urls.indexOf(url)]).buffer });
        }
      }));
    },
    audio: {
      currentTime: 0,
      async decodeAudioData(bytes) {
        const data = structuredClone(bytes, { transfer: [bytes] });
        decoded.push(new Uint8Array(data)[0]);
        return data;
      },
      createGain: () => ({ connect() {}, gain: { setValueAtTime() {}, linearRampToValueAtTime() {} } }),
      createBufferSource: () => ({ connect: gain => gain, start: time => starts.push(time), stop() {} })
    }
  };
  const controls = runInNewContext(read('score.js') + '\n' + begin + `
    function openingScore(){}
    function startSceneSound(){schedule()}
    ({begin, schedule, active:()=>deck})
  `, context);
  return { ...controls, context, requests, decoded, starts };
}

test('sound entry starts three requests at 0% and plays the first independently', async () => {
  const p = player();
  assert.equal(p.requests.length, 0);
  p.begin(true);
  assert.deepEqual(p.requests.map(r => r.url), urls);
  assert.ok(p.requests.every(r => r.stage === 0));
  assert.deepEqual(p.requests.map(r => r.priority), ['high', 'low', 'low']);
  p.schedule();
  p.requests[0].finish();
  await flush();
  assert.deepEqual(p.decoded, [0]);
  p.requests[2].finish();
  p.requests[1].finish();
  await flush();
  assert.deepEqual(p.decoded, [0]);
  for (let i = 1; i <= 3; i++) {
    const join = p.active().join;
    p.context.audio.currentTime = join - 33;
    p.schedule();
    await flush();
    assert.equal(p.starts[i], join);
  }
  assert.deepEqual(p.decoded, [0, 1, 2, 0]);
  assert.equal(p.requests.length, 3);
});

test('silent entry, replay and later unmute reuse the downloads', async () => {
  const p = player();
  p.begin(false);
  assert.deepEqual(p.requests.map(r => r.url), urls);
  p.context.stage = -1;
  p.begin(false);
  p.requests.forEach(r => r.finish());
  await flush();
  assert.equal(p.starts.length, 0);
  assert.equal(p.decoded.length, 0);
  p.context.enabled = true;
  p.schedule();
  await flush();
  assert.deepEqual(p.decoded, [0]);
  assert.equal(p.requests.length, 3);
});

test('a failed background track retries without discarding the rest', async () => {
  const p = player();
  p.begin(true);
  p.requests.forEach((r, i) => r.finish(i !== 1));
  await flush();
  p.context.audio.currentTime = p.active().join - 33;
  p.schedule();
  assert.equal(p.requests.length, 4);
  assert.equal(p.requests[3].url, urls[1]);
  p.requests[3].finish();
  await flush();
  assert.deepEqual(p.decoded, [0, 1]);
});
