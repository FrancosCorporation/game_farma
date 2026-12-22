import assert from 'node:assert/strict';
import { nextFrameMark, resolveQuality, shouldRenderFrame } from '../src/scene/qualitySettings.js';

const low = resolveQuality('low', { devicePixelRatio: 2 });
assert.equal(low.maxFps, 30);
assert.equal(low.pixelRatio, 1);
assert.equal(low.shadows, false);
assert.equal(low.postProcessing, false);

const balanced = resolveQuality('balanced', { devicePixelRatio: 2 });
assert.equal(balanced.maxFps, 60);
assert.equal(balanced.pixelRatio, 1.5);

const high = resolveQuality('high', { devicePixelRatio: 2 });
assert.equal(high.maxFps, 60);
assert.equal(high.pixelRatio, 2);

assert.equal(shouldRenderFrame(100, Number.NEGATIVE_INFINITY, 30), true, 'first frame renders immediately');
assert.equal(shouldRenderFrame(116, 100, 30), false, 'Leve skips frames before its 30 FPS interval');
assert.equal(shouldRenderFrame(133, 100, 30), true, 'Leve renders when its interval elapses');
assert.equal(shouldRenderFrame(117, 100, 60), true, 'balanced/high render when the 60 FPS interval elapses');
assert.equal(shouldRenderFrame(116, 100, 0), true, 'invalid cap does not stall rendering');

for (const maxFps of [30, 60]) {
  for (const hz of [60, 90, 120, 144]) {
    let mark = Number.NEGATIVE_INFINITY;
    let rendered = 0;
    for (let tick = 0; tick < hz * 10; tick++) {
      const now = (tick * 1000) / hz;
      if (!shouldRenderFrame(now, mark, maxFps)) continue;
      mark = nextFrameMark(now, mark, maxFps);
      rendered++;
    }
    assert.ok(Math.abs(rendered - maxFps * 10) <= 1, `${hz} Hz com alvo ${maxFps}: ${rendered} quadros em 10 s`);
  }
}
assert.equal(nextFrameMark(5000, 100, 60), 5000, 'pausa longa recomeça sem rajada de quadros');
assert.equal(nextFrameMark(116, 100, 0), 116, 'limite inválido não trava o relógio');

console.log('PASS quality settings: low preset caps rendering at 30 FPS without changing geometry; balanced/high allow 60 FPS');
