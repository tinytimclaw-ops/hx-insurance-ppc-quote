// Get agent from URL params
const urlParams = new URLSearchParams(window.location.search);
const agent = urlParams.get('agent') || 'WT411';

let currentStep = 1;
let certResponse = null;

// Initialize dates
function initDates() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const startInput = document.querySelector('[name="startDate"]');
  const endInput = document.querySelector('[name="endDate"]');

  startInput.min = today.toISOString().split('T')[0];
  startInput.value = tomorrow.toISOString().split('T')[0];

  const endDate = new Date(tomorrow);
  endDate.setDate(endDate.getDate() + 7);
  endInput.value = endDate.toISOString().split('T')[0];
  endInput.min = tomorrow.toISOString().split('T')[0];

  // Update end date min when start date changes
  startInput.addEventListener('change', function() {
    const newStart = new Date(this.value);
    const newEnd = new Date(newStart);
    newEnd.setDate(newEnd.getDate() + 1);
    endInput.min = newEnd.toISOString().split('T')[0];

    if (new Date(endInput.value) <= new Date(this.value)) {
      newEnd.setDate(newEnd.getDate() + 6);
      endInput.value = newEnd.toISOString().split('T')[0];
    }
  });
}

// Handle cover type selection
document.querySelectorAll('[name="coverType"]').forEach(radio => {
  radio.addEventListener('change', function() {
    const endDateGroup = document.getElementById('endDateGroup');
    if (this.value === 'annual') {
      endDateGroup.style.display = 'none';
      document.querySelector('[name="endDate"]').removeAttribute('required');
    } else {
      endDateGroup.style.display = 'block';
      document.querySelector('[name="endDate"]').setAttribute('required', 'required');
    }
  });
});

// Handle region change
function handleRegionChange(region) {
  const subQuestion = document.getElementById('subQuestion');
  const subLabel = document.getElementById('subQuestionLabel');

  if (region === 'Europe') {
    subLabel.textContent = 'Visiting Spain, Cyprus, Malta, Turkey, or Greece?';
    subQuestion.style.display = 'block';
    document.querySelector('[name="subRegion"]').setAttribute('required', 'required');
  } else if (region === 'Worldwide') {
    subLabel.textContent = 'Visiting USA, Canada, Mexico, or the Caribbean?';
    subQuestion.style.display = 'block';
    document.querySelector('[name="subRegion"]').setAttribute('required', 'required');
  } else {
    subQuestion.style.display = 'none';
    document.querySelector('[name="subRegion"]').removeAttribute('required');
    document.querySelectorAll('[name="subRegion"]').forEach(r => r.checked = false);
  }
}

// Generate traveller forms
function generateTravellerForms(count) {
  const container = document.getElementById('travellerForms');
  container.innerHTML = '';

  for (let i = 1; i <= parseInt(count); i++) {
    const form = document.createElement('div');
    form.className = 'traveller-form';
    form.innerHTML = `
      <h4>Traveller ${i}</h4>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Title</label>
          <select name="traveller${i}_title" class="form-control" required>
            <option value="">Select...</option>
            <option value="Mr">Mr</option>
            <option value="Mrs">Mrs</option>
            <option value="Miss">Miss</option>
            <option value="Ms">Ms</option>
            <option value="Dr">Dr</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">First name</label>
          <input type="text" name="traveller${i}_firstName" class="form-control" required>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Last name</label>
          <input type="text" name="traveller${i}_lastName" class="form-control" required>
        </div>
        <div class="form-group">
          <label class="form-label">Date of birth (DD/MM/YYYY)</label>
          <input type="text" name="traveller${i}_dob" class="form-control" placeholder="31/12/1990" pattern="\\d{2}/\\d{2}/\\d{4}" required>
        </div>
      </div>
    `;
    container.appendChild(form);
  }
}

// Handle medical question A
document.querySelectorAll('[name="medicalA"]').forEach(radio => {
  radio.addEventListener('change', function() {
    const medicalB = document.getElementById('medicalB');
    if (this.value === 'no') {
      medicalB.style.display = 'block';
      document.querySelectorAll('[name="medicalB"]').forEach(r => r.setAttribute('required', 'required'));
    } else {
      medicalB.style.display = 'none';
      document.querySelectorAll('[name="medicalB"]').forEach(r => {
        r.removeAttribute('required');
        r.checked = false;
      });
      document.getElementById('undiagnosedNote').style.display = 'none';
    }
  });
});

// Handle medical question B
document.querySelectorAll('[name="medicalB"]').forEach(radio => {
  radio.addEventListener('change', function() {
    const note = document.getElementById('undiagnosedNote');
    note.style.display = this.value === 'yes' ? 'block' : 'none';
  });
});

// Navigate steps
function nextStep() {
  const currentStepEl = document.querySelector(`.form-step[data-step="${currentStep}"]`);
  const inputs = currentStepEl.querySelectorAll('[required]');

  let valid = true;
  inputs.forEach(input => {
    if (!input.checkValidity()) {
      input.reportValidity();
      valid = false;
    }
  });

  if (!valid) return;

  // Fire background cert call at step 4
  if (currentStep === 4) {
    const formData = new FormData(document.getElementById('quoteForm'));
    fireCertificateCall(formData, 'non-medical');
  }

  document.querySelector(`.step[data-step="${currentStep}"]`).classList.remove('active');
  document.querySelector(`.step[data-step="${currentStep}"]`).classList.add('completed');

  currentStepEl.classList.remove('active');
  currentStep++;

  document.querySelector(`.step[data-step="${currentStep}"]`).classList.add('active');
  document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function prevStep() {
  document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.remove('active');
  document.querySelector(`.step[data-step="${currentStep}"]`).classList.remove('active');

  currentStep--;

  document.querySelector(`.step[data-step="${currentStep}"]`).classList.remove('completed');
  document.querySelector(`.step[data-step="${currentStep}"]`).classList.add('active');
  document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Get destination ID
function getDestinationId(formData) {
  const coverType = formData.get('coverType');
  const region = formData.get('region');
  const subRegion = formData.get('subRegion');

  if (coverType === 'single') {
    if (region === 'UK') return 1;
    if (region === 'Europe') return subRegion === 'yes' ? 7 : 6;
    if (region === 'ANZ') return 4;
    if (region === 'Worldwide') return subRegion === 'yes' ? 3 : 5;
  } else if (coverType === 'annual') {
    if (region === 'UK') return 1;
    if (region === 'Europe') return 7;
    if (region === 'ANZ') return 5;
    if (region === 'Worldwide') return subRegion === 'yes' ? 3 : 5;
  }
  return 1;
}

// Convert DD/MM/YYYY to YYYY-MM-DD
function convertDate(ddmmyyyy) {
  const parts = ddmmyyyy.split('/');
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

// Fire HAPI certificate call
async function fireCertificateCall(formData, policySubtype) {
  const coverType = formData.get('coverType');
  const startDate = formData.get('startDate');
  let endDate = formData.get('endDate');

  // Calculate annual end date
  if (coverType === 'annual') {
    const start = new Date(startDate);
    const end = new Date(start);
    end.setFullYear(end.getFullYear() + 1);
    end.setDate(end.getDate() - 1);
    endDate = end.toISOString().split('T')[0];
  }

  const travellerCount = parseInt(formData.get('travellerCount'));
  const people = [];

  for (let i = 1; i <= travellerCount; i++) {
    people.push({
      title: formData.get(`traveller${i}_title`),
      first_name: formData.get(`traveller${i}_firstName`),
      last_name: formData.get(`traveller${i}_lastName`),
      dob: convertDate(formData.get(`traveller${i}_dob`))
    });
  }

  const requestBody = {
    from: startDate,
    to: endDate,
    destination_id: getDestinationId(formData),
    agent: agent,
    policySubtype: policySubtype,
    holidayValue: parseInt(formData.get('holidayCost')),
    family_group_id: 1,
    country: 'GBR',
    cruise: false,
    email: null,
    unrecSend: 1,
    renewal: 0,
    people: people
  };

  const sid = Math.random().toString(16).substring(2);

  try {
    const response = await fetch(`https://hapi.holidayextras.co.uk/insurance/certificates/new?token=4ad4966f-0b6a-49a9-8601-2a456aeb5c03&sid=${sid}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (response.ok) {
      certResponse = await response.json();
    }
  } catch (error) {
    console.error('Certificate call failed:', error);
  }
}

// Build redirect URL
function buildRedirectUrl(formData, medicalScreening = false) {
  const coverType = formData.get('coverType');
  const startDate = formData.get('startDate');
  let endDate = formData.get('endDate');

  if (coverType === 'annual') {
    const start = new Date(startDate);
    const end = new Date(start);
    end.setFullYear(end.getFullYear() + 1);
    end.setDate(end.getDate() - 1);
    endDate = end.toISOString().split('T')[0];
  }

  const params = new URLSearchParams({
    agent: agent,
    ppts: '',
    customer_ref: '',
    annual_only: coverType === 'annual' ? '1' : '0',
    out: startDate,
    in: endDate,
    destination: '',
    destination_id: getDestinationId(formData),
    travellers: formData.get('travellerCount'),
    renewal: '0',
    cruise: '0',
    winterSports: '0',
    carHireExcess: '0',
    unrecSend: '0',
    holidayValue: formData.get('holidayCost'),
    familyGroupID: '1',
    policySubtype: medicalScreening ? 'medical' : 'non-medical'
  });

  if (certResponse) {
    params.set('certificateID', certResponse.certificateID);
    params.set('hash', certResponse.insHash);
  }

  const path = medicalScreening ? '/insurance/medicalScreening' : '/insurance';
  return `https://www.holidayextras.com/static/?selectProduct=ins#${path}?${params.toString()}`;
}

// Handle form submit
document.getElementById('quoteForm').addEventListener('submit', async function(e) {
  e.preventDefault();

  const formData = new FormData(this);
  const medicalA = formData.get('medicalA');

  const submitBtn = document.getElementById('submitBtn');
  const spinner = submitBtn.querySelector('.btn-spinner');
  const text = submitBtn.querySelector('.btn-text');

  submitBtn.disabled = true;
  spinner.style.display = 'inline-block';
  text.textContent = 'Processing...';

  if (medicalA === 'yes') {
    // Fire medical cert and redirect
    await fireCertificateCall(formData, 'medical');
    window.location.href = buildRedirectUrl(formData, true);
  } else {
    // Wait for background cert if still pending
    if (!certResponse) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    window.location.href = buildRedirectUrl(formData, false);
  }
});

// Initialize on page load
window.addEventListener('DOMContentLoaded', function() {
  initDates();
});
