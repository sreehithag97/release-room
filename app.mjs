import { createRelease } from './release.mjs';
import { scenarios } from './scenarios.mjs?v=2';

const $ = id => document.getElementById(id);
const key = 'release-room-v1';
const saved = {};
let scenario = scenarios[0];
let release, state, selected;

try {
  const value = JSON.parse(localStorage.getItem(key) ?? '{}');
  for (const item of scenarios) {
    const candidate = value?.[item.id];
    if (!candidate) continue;
    try { createRelease(item.steps).inspect(candidate); saved[item.id] = candidate; } catch {}
  }
} catch {}

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function selectScenario(id) {
  scenario = scenarios.find(item => item.id === id) ?? scenarios[0];
  release = createRelease(scenario.steps);
  state = saved[scenario.id] ?? release.empty();
  selected = release.plan()[0][0];
  $('status').textContent = '';
  render();
}

function change(next, message) {
  state = next;
  saved[scenario.id] = state;
  try { localStorage.setItem(key, JSON.stringify(saved)); } catch {}
  $('status').textContent = message;
  render();
}

function render() {
  const all = release.inspect(state);
  const counts = state.completed.length;
  const waves = release.plan();
  const task = scenario.steps.find(step => step.id === selected);
  const current = all.find(item => item.id === task.id);
  const name = id => scenario.steps.find(step => step.id === id).name;
  $('scenario-title').textContent = scenario.title;
  $('tools').textContent = scenario.tools;
  $('brief').textContent = scenario.brief;
  $('experience').textContent = scenario.experience;
  $('metric').textContent = counts + ' / ' + all.length + ' verified';
  $('progress').max = all.length;
  $('progress').value = counts;
  $('gate').textContent = counts === all.length ? 'Rollout verified' : 'Rollout in progress';
  $('wave-count').textContent = waves.length + ' dependency stages';
  $('plan').replaceChildren(...waves.map((wave, index) => {
    const row = node('section', '', 'wave');
    row.append(node('h3', 'Stage ' + (index + 1)));
    for (const id of wave) {
      const item = all.find(step => step.id === id);
      const button = node('button', '', 'task');
      button.type = 'button';
      button.dataset.id = id;
      button.setAttribute('aria-pressed', String(id === selected));
      button.append(node('strong', name(id)), node('span', item.status === 'complete' ? 'Verified' : item.status, 'tag ' + item.status));
      button.addEventListener('click', () => {
        selected = id;
        render();
        $('plan').querySelector('[aria-pressed="true"]').focus();
      });
      row.append(button);
    }
    return row;
  }));

  const downstream = release.impact(selected).slice(1);
  const detail = $('detail');
  const action = node('button', current.status === 'complete' ? 'Simulate rollback' : 'Mark verified', 'action');
  action.type = 'button';
  action.disabled = current.status === 'blocked';
  action.addEventListener('click', () => {
    if (current.status === 'complete') {
      const count = release.impact(selected).filter(id => state.completed.includes(id)).length;
      change(release.rollback(state, selected), 'Rollback reopened ' + count + (count === 1 ? ' step.' : ' steps.'));
    } else {
      change(release.complete(state, selected), 'Verified ' + task.name + '.');
    }
    $('detail').querySelector('button:not(:disabled)')?.focus();
  });
  detail.replaceChildren(
    node('p', task.owner + ' · ' + task.phase, 'eyebrow'),
    node('h3', task.name, 'detail-title'),
    node('h4', 'Verification'),
    node('p', task.check),
    node('h4', 'Downstream impact'),
    node('p', downstream.length ? downstream.map(name).join(' · ') : 'This is the final step.'),
    node('h4', 'Rollback procedure'),
    node('p', task.undo),
    ...(current.blockedBy.length ? [node('p', 'Waiting on ' + current.blockedBy.map(name).join(' and '), 'blocked-note')] : []),
    action,
  );
  $('history').replaceChildren(...(state.history.length ? state.history : ['No release activity yet.']).map(entry => node('li', entry)));
}

for (const item of scenarios) {
  const option = node('option', item.title);
  option.value = item.id;
  $('scenario').append(option);
}
$('scenario').addEventListener('change', event => selectScenario(event.target.value));
$('reset').addEventListener('click', () => change(release.empty(), 'Scenario reset.'));
$('export').addEventListener('click', () => {
  const report = {
    scenario: scenario.title, generatedAt: new Date().toISOString(), stages: release.plan(),
    steps: release.inspect(state).map(item => {
      const step = scenario.steps.find(candidate => candidate.id === item.id);
      return { ...item, name: step.name, verification: step.check, rollback: step.undo };
    }),
    activity: state.history,
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
  const link = node('a');
  link.href = url;
  link.download = 'release-room-' + scenario.id + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $('status').textContent = 'Release report exported.';
});
selectScenario(scenario.id);
