const form = document.querySelector('#regForm');
const fields = [...form.querySelectorAll('[name]:not([name="website"])')];
const progress = document.querySelector('#progress');
const progressBar = document.querySelector('.bar');
const message = document.querySelector('#msg');
const submitButton = document.querySelector('#submitBtn');
const steps = [...document.querySelectorAll('.wizard-step')];
const backButton = document.querySelector('#backBtn');
const nextButton = document.querySelector('#nextBtn');
const stepCount = document.querySelector('#stepCount');
let currentStep = 0;

const today = new Date();
const todayString = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0')
].join('-');
document.querySelector('#dob').max = todayString;

function updateProgress() {
  const validCount = fields.filter(field =>
    field.value.trim() && field.checkValidity()
  ).length;
  const percentage = Math.round(validCount / fields.length * 100);
  progress.style.width = `${percentage}%`;
  progressBar.setAttribute('aria-valuenow', String(percentage));

  document.querySelectorAll('#steps li').forEach(item => {
    const groupFields = [...document.querySelectorAll(
      `#${item.dataset.group} [name]`
    )];
    const complete = groupFields.every(field =>
      field.value.trim() && field.checkValidity() && !field.classList.contains('bad')
    );
    item.classList.toggle('done', complete);
  });
}

function showStep(index, focus = true) {
  currentStep = index;
  steps.forEach((step, stepIndex) => {
    step.hidden = stepIndex !== currentStep;
  });
  document.querySelectorAll('#steps li').forEach((item, index) => {
    if (index === currentStep) {
      item.setAttribute('aria-current', 'step');
    } else {
      item.removeAttribute('aria-current');
    }
  });
  backButton.hidden = currentStep === 0;
  nextButton.hidden = currentStep === steps.length - 1;
  submitButton.hidden = currentStep !== steps.length - 1;
  stepCount.textContent = `Step ${currentStep + 1} of ${steps.length}`;
  message.textContent = '';

  if (focus) {
    const firstField = steps[currentStep].querySelector('[name]');
    if (firstField) firstField.focus({ preventScroll: true });
  }
}

function validateStep(index) {
  const stepFields = [...steps[index].querySelectorAll('[name]')];
  const invalidFields = stepFields.filter(field =>
    !field.value.trim() || !field.checkValidity()
  );
  invalidFields.forEach(field => field.classList.add('bad'));
  updateProgress();

  if (invalidFields.length) {
    message.textContent = 'Please complete this section with valid information.';
    invalidFields[0].focus();
    return false;
  }
  return true;
}

fields.forEach(field => {
  const refreshField = () => {
    field.classList.remove('bad');
    message.textContent = '';
    updateProgress();
  };
  field.addEventListener('input', refreshField);
  field.addEventListener('change', refreshField);
});

nextButton.addEventListener('click', () => {
  if (validateStep(currentStep)) showStep(currentStep + 1);
});
backButton.addEventListener('click', () => showStep(currentStep - 1));

form.addEventListener('submit', async event => {
  event.preventDefault();
  message.textContent = '';

  if (!validateStep(currentStep)) {
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Submitting...';
  message.textContent = 'Submitting application...';

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: new URLSearchParams(new FormData(form))
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Server error. Please try again.');
    }

    const details = document.querySelector('#details');
    details.replaceChildren();
    Object.entries(result.data).forEach(([key, value]) => {
      const row = document.createElement('tr');
      const heading = document.createElement('th');
      const detail = document.createElement('td');
      heading.textContent = key;
      detail.textContent = value;
      row.append(heading, detail);
      details.append(row);
    });

    document.querySelector('#appId').textContent = result.id;
    form.hidden = true;
    document.querySelector('#result').hidden = false;
    document.querySelector('#result').scrollIntoView({ behavior: 'smooth' });
  } catch (error) {
    message.textContent = error.message || 'Unable to submit. Please try again.';
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Submit application';
  }
});

document.querySelector('#again').addEventListener('click', () => location.reload());
document.querySelector('#printBtn').addEventListener('click', () => window.print());
updateProgress();
showStep(0, false);
