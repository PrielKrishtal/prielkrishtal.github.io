interface Step {
  node: string;
  state?: string;
  end?: 'fail';
  mark?: 'retry';
}

interface PathSpec {
  id: string;
  note: string;
  steps: Step[];
}

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const CASCADE_MS = 170;

function lightPath(figure: HTMLElement, path: PathSpec, stepMs: number) {
  const nodes = [...figure.querySelectorAll<HTMLElement>('[data-node]')];
  const states = [...figure.querySelectorAll<HTMLElement>('[data-state-item]')];
  [...nodes, ...states].forEach((element) => {
    element.style.setProperty('--d', '0ms');
    element.classList.remove('is-lit', 'is-end-fail', 'is-current', 'is-retry');
  });
  figure.dataset.active = path.id;
  void figure.offsetWidth;

  let lastState: HTMLElement | undefined;
  path.steps.forEach((step, index) => {
    const delay = `${index * stepMs}ms`;
    const node = nodes.find((candidate) => candidate.dataset.node === step.node);
    if (node && !node.classList.contains('is-lit')) {
      node.style.setProperty('--d', delay);
      node.classList.add('is-lit');
    }
    if (step.end === 'fail') node?.classList.add('is-end-fail');
    if (step.mark === 'retry') node?.classList.add('is-retry');

    const state = states.find((candidate) => candidate.dataset.stateItem === step.state);
    if (!state) return;
    state.style.setProperty('--d', delay);
    state.classList.add('is-lit');
    if (step.end === 'fail') state.classList.add('is-end-fail');
    lastState = state;
  });
  lastState?.classList.add('is-current');
}

document.querySelectorAll<HTMLElement>('[data-diagram]').forEach((figure) => {
  const paths = JSON.parse(figure.dataset.paths ?? '[]') as PathSpec[];
  const buttons = [...figure.querySelectorAll<HTMLButtonElement>('[data-path]')];
  const note = figure.querySelector<HTMLElement>('[data-note]');

  buttons.forEach((button) =>
    button.addEventListener('click', () => {
      const path = paths.find((candidate) => candidate.id === button.dataset.path);
      if (!path || !note) return;
      buttons.forEach((candidate) => candidate.setAttribute('aria-pressed', String(candidate === button)));
      note.textContent = path.note;
      lightPath(figure, path, reduceMotion.matches ? 0 : CASCADE_MS);
    }),
  );
});
