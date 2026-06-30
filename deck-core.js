export function createDeckController(totalSlides) {
  if (!Number.isInteger(totalSlides) || totalSlides < 1) {
    throw new Error("totalSlides must be a positive integer");
  }

  let index = 0;
  const listeners = new Set();

  function clamp(next) {
    return Math.max(0, Math.min(totalSlides - 1, next));
  }

  function notify() {
    const state = getState();
    listeners.forEach((listener) => listener(state));
  }

  function goTo(next) {
    const nextIndex = clamp(next);
    if (nextIndex === index) return getState();
    index = nextIndex;
    notify();
    return getState();
  }

  function next() {
    return goTo(index + 1);
  }

  function prev() {
    return goTo(index - 1);
  }

  function getState() {
    return {
      index,
      total: totalSlides,
      progress: totalSlides === 1 ? 1 : index / (totalSlides - 1),
      atStart: index === 0,
      atEnd: index === totalSlides - 1,
    };
  }

  function subscribe(listener) {
    listeners.add(listener);
    listener(getState());
    return () => listeners.delete(listener);
  }

  return { goTo, next, prev, getState, subscribe };
}

export function directionFromSwipe(startX, endX, threshold = 56) {
  const delta = endX - startX;
  if (Math.abs(delta) < threshold) return "none";
  return delta < 0 ? "next" : "prev";
}
