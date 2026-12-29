/* eslint-disable unicorn/prefer-event-target -- testing EventEmitter.getMaxListeners/setMaxListeners */
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import test from 'node:test';
import {incrementMaxListeners} from '../../lib/utils/max-listeners.js';

test('incrementMaxListeners restores maxListeners on abort', () => {
	const emitter = new EventEmitter();
	const controller = new AbortController();

	emitter.setMaxListeners(10);
	incrementMaxListeners(emitter, 5, controller.signal);
	assert.equal(emitter.getMaxListeners(), 15);

	controller.abort();
	assert.equal(emitter.getMaxListeners(), 10);
});

test('incrementMaxListeners keeps maxListeners at 0 on abort', () => {
	const emitter = new EventEmitter();
	const controller = new AbortController();

	incrementMaxListeners(emitter, 5, controller.signal);
	emitter.setMaxListeners(0);

	controller.abort();
	assert.equal(emitter.getMaxListeners(), 0);
});

test('incrementMaxListeners keeps maxListeners at Infinity on abort', () => {
	const emitter = new EventEmitter();
	const controller = new AbortController();

	incrementMaxListeners(emitter, 5, controller.signal);
	emitter.setMaxListeners(Infinity);

	controller.abort();
	assert.equal(emitter.getMaxListeners(), Infinity);
});

test('incrementMaxListeners clamps maxListeners to 1 when lowered below increment before abort', () => {
	const emitter = new EventEmitter();
	const controller = new AbortController();

	incrementMaxListeners(emitter, 5, controller.signal);
	emitter.setMaxListeners(2);

	controller.abort();
	assert.equal(emitter.getMaxListeners(), 1);
});
