export function createTaskGraph(tasks) {
  if (!Array.isArray(tasks)) throw new TypeError('Expected an array of tasks');
  const byId = new Map();
  for (const task of tasks) {
    if (typeof task?.id !== 'string' || !task.id.trim()) throw new TypeError('Every task needs a nonempty id');
    if (byId.has(task.id)) throw new Error('Duplicate task: ' + task.id);
    const needs = task.needs ?? [];
    if (!Array.isArray(needs) || needs.some(id => typeof id !== 'string')) throw new TypeError('Invalid prerequisites for ' + task.id);
    byId.set(task.id, [...new Set(needs)]);
  }

  const dependents = new Map([...byId.keys()].map(id => [id, []]));
  for (const [id, needs] of byId) {
    for (const dependency of needs) {
      if (!byId.has(dependency)) throw new Error('Unknown prerequisite ' + dependency + ' for ' + id);
      dependents.get(dependency).push(id);
    }
  }

  const remaining = new Map([...byId].map(([id, needs]) => [id, needs.length]));
  const waves = [];
  let ready = [...remaining].filter(([, count]) => count === 0).map(([id]) => id);
  let visited = 0;
  while (ready.length) {
    waves.push(ready);
    visited += ready.length;
    const next = [];
    for (const id of ready) {
      for (const dependent of dependents.get(id)) {
        const count = remaining.get(dependent) - 1;
        remaining.set(dependent, count);
        if (count === 0) next.push(dependent);
      }
    }
    ready = next;
  }
  if (visited !== byId.size) {
    const chain = [];
    const seen = new Map();
    let id = [...remaining].find(([, count]) => count > 0)[0];
    while (!seen.has(id)) {
      seen.set(id, chain.length);
      chain.push(id);
      id = byId.get(id).find(dependency => remaining.get(dependency) > 0);
    }
    const cycle = [...chain.slice(seen.get(id)), id];
    const error = new Error('Dependency cycle: ' + cycle.join(' → '));
    error.cycle = cycle;
    throw error;
  }

  function inspect(completed = []) {
    const done = new Set(completed);
    for (const id of done) {
      if (!byId.has(id)) throw new Error('Unknown completed task: ' + id);
      if (byId.get(id).some(dependency => !done.has(dependency))) {
        throw new Error('Completed task has unfinished prerequisites: ' + id);
      }
    }
    return [...byId].map(([id, needs]) => {
      const blockedBy = needs.filter(dependency => !done.has(dependency));
      return { id, status: done.has(id) ? 'complete' : blockedBy.length ? 'blocked' : 'ready', blockedBy };
    });
  }

  return Object.freeze({
    plan: () => waves.map(wave => [...wave]),
    inspect,
  });
}
