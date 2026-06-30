import assert from "node:assert/strict";
import { createDeckController, directionFromSwipe } from "./deck-core.js";

const deck = createDeckController(4);
assert.equal(deck.getState().index, 0);
assert.equal(deck.getState().atStart, true);

deck.next();
deck.next();
assert.equal(deck.getState().index, 2);
assert.equal(deck.getState().progress, 2 / 3);

deck.goTo(99);
assert.equal(deck.getState().index, 3);
assert.equal(deck.getState().atEnd, true);

deck.prev();
assert.equal(deck.getState().index, 2);

let observed = null;
const unsubscribe = deck.subscribe((state) => {
  observed = state.index;
});
deck.goTo(1);
assert.equal(observed, 1);
unsubscribe();

assert.equal(directionFromSwipe(900, 700), "next");
assert.equal(directionFromSwipe(700, 900), "prev");
assert.equal(directionFromSwipe(700, 730), "none");

assert.throws(() => createDeckController(0), /positive integer/);
