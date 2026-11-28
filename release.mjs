import { createTaskGraph } from './task-graph.mjs';

export function createRelease(steps) {
  const graph = createTaskGraph(steps);
  const byId = new Map(steps.map(step => [step.id, step]));
  const empty = () => ({ completed: [], history: [] });

  function validate(state) {
    if (!state || !Array.isArray(state.completed) || !Array.isArray(state.history)
      || state.history.some(item => typeof item !== 'string') || new Set(state.completed).size !== state.completed.length) {
      throw new TypeError('Invalid release state');
    }
    return graph.inspect(state.completed);
  }

  function impact(id) {
    if (!byId.has(id)) throw new Error('Unknown release step');
    const affected = new Set([id]);
    const waves = graph.plan();
    for (const wave of waves) {
      for (const stepId of wave) {
        if (byId.get(stepId).needs?.some(dependency => affected.has(dependency))) affected.add(stepId);
      }
    }
    return waves.flat().filter(stepId => affected.has(stepId));
  }

  function complete(state, id) {
    const task = validate(state).find(item => item.id === id);
    if (task?.status !== 'ready') throw new Error('Complete prerequisites before verifying this step');
    return { completed: [...state.completed, id], history: ['Verified ' + byId.get(id).name, ...state.history].slice(0, 50) };
  }

  function rollback(state, id) {
    validate(state);
    if (!state.completed.includes(id)) throw new Error('Only verified steps can be rolled back');
    const affected = impact(id).filter(stepId => state.completed.includes(stepId)).reverse();
    return {
      completed: state.completed.filter(stepId => !affected.includes(stepId)),
      history: ['Rolled back ' + affected.map(stepId => byId.get(stepId).name).join(' → '), ...state.history].slice(0, 50),
    };
  }

  return { empty, inspect: validate, plan: graph.plan, impact, complete, rollback };
}
