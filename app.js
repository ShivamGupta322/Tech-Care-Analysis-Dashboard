

// ============================================
// API CONFIGURATION
// ============================================
const API_URL = 'https://fedskillstest.coalitiontechnologies.workers.dev';
const API_USERNAME = 'coalition';
const API_PASSWORD = 'skills-test';


function getAuthHeader() {
  const credentials = `${API_USERNAME}:${API_PASSWORD}`;
  const encoded = btoa(credentials);
  return `Basic ${encoded}`;
}

// ============================================
// DATA FETCHING
// ============================================

/**
 * Fetch all patient data from the API
 * @returns {Promise<Array>} 
 */
async function fetchPatientData() {
  try {
    const response = await fetch(API_URL, {
      method: 'GET',
      headers: {
        'Authorization': getAuthHeader()
      }
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching patient data:', error);
    throw error;
  }
}


function findJessicaTaylor(patients) {
  const jessica = patients.find(
    patient => patient.name === 'Jessica Taylor'
  );

  if (!jessica) {
    throw new Error('Patient Jessica Taylor not found in API data');
  }

  return jessica;
}

// ============================================
// UI POPULATION FUNCTIONS
// ============================================


function populatePatientsList(patients, activePatientName) {
  const listContainer = document.getElementById('patients-list');
  const loadingSpinner = document.getElementById('patients-loading');

  if (loadingSpinner) {
    loadingSpinner.remove();
  }

  listContainer.innerHTML = '';

  patients.forEach((patient, index) => {
    const isActive = patient.name === activePatientName;
    const patientEl = document.createElement('div');
    patientEl.className = `patient-item${isActive ? ' patient-item--active' : ''}`;
    patientEl.style.animationDelay = `${index * 0.03}s`;
    patientEl.setAttribute('role', 'button');
    patientEl.setAttribute('tabindex', '0');
    patientEl.setAttribute('aria-label', `Patient: ${patient.name}`);

    patientEl.innerHTML = `
      <img src="${patient.profile_picture}" alt="${patient.name}" class="patient-item__avatar" loading="lazy">
      <div class="patient-item__info">
        <span class="patient-item__name">${patient.name}</span>
        <span class="patient-item__meta">${patient.gender}, ${patient.age}</span>
      </div>
      <div class="patient-item__more">
        <svg width="3.75" height="18" viewBox="0 0 4 18" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="2" cy="2" r="2" fill="#072635"/>
          <circle cx="2" cy="9" r="2" fill="#072635"/>
          <circle cx="2" cy="16" r="2" fill="#072635"/>
        </svg>
      </div>
    `;

    listContainer.appendChild(patientEl);
  });
}


function populatePatientProfile(patient) {

  const avatar = document.getElementById('patient-avatar');
  avatar.src = patient.profile_picture;
  avatar.alt = patient.name;

  document.getElementById('patient-name').textContent = patient.name;

  const dobFormatted = formatDateOfBirth(patient.date_of_birth);
  document.getElementById('patient-dob').textContent = dobFormatted;

  document.getElementById('patient-gender').textContent = patient.gender;

  document.getElementById('patient-phone').textContent = patient.phone_number;

  document.getElementById('patient-emergency').textContent = patient.emergency_contact;
  document.getElementById('patient-insurance').textContent = patient.insurance_type;
}


function formatDateOfBirth(dob) {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const parts = dob.split('/');
  const month = parseInt(parts[0], 10) - 1;
  const day = parseInt(parts[1], 10);
  const year = parseInt(parts[2], 10);

  return `${months[month]} ${day}, ${year}`;
}


function populateVitalSigns(latestDiagnosis) {

  document.getElementById('respiratory-value').textContent = `${latestDiagnosis.respiratory_rate.value} bpm`;
  document.getElementById('respiratory-status').textContent = latestDiagnosis.respiratory_rate.levels;

  document.getElementById('temperature-value').textContent = `${latestDiagnosis.temperature.value}°F`;
  document.getElementById('temperature-status').textContent = latestDiagnosis.temperature.levels;

  document.getElementById('heartrate-value').textContent = `${latestDiagnosis.heart_rate.value} bpm`;
  const heartrateStatusText = document.getElementById('heartrate-status-text');
  heartrateStatusText.textContent = latestDiagnosis.heart_rate.levels;
  document.getElementById('systolic-value').textContent = latestDiagnosis.blood_pressure.systolic.value;
  document.getElementById('systolic-level-text').textContent = latestDiagnosis.blood_pressure.systolic.levels;
  document.getElementById('diastolic-value').textContent = latestDiagnosis.blood_pressure.diastolic.value;
  document.getElementById('diastolic-level-text').textContent = latestDiagnosis.blood_pressure.diastolic.levels;
}


function populateDiagnosticList(diagnosticList) {
  const tableBody = document.getElementById('diagnostic-table-body');
  tableBody.innerHTML = '';

  diagnosticList.forEach(item => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${item.name}</td>
      <td>${item.description}</td>
      <td>${item.status}</td>
    `;
    tableBody.appendChild(row);
  });
}


function populateLabResults(labResults) {
  const labList = document.getElementById('lab-results-list');
  labList.innerHTML = '';

  labResults.forEach(result => {
    const li = document.createElement('li');
    li.className = 'lab-results__item';
    li.innerHTML = `
      <span class="lab-results__item-name">${result}</span>
      <button class="lab-results__download-btn" aria-label="Download ${result}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#072635" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
      </button>
    `;
    labList.appendChild(li);
  });
}

// ============================================
// BLOOD PRESSURE CHART
// ============================================


function createBloodPressureChart(diagnosisHistory) {
  const last6Months = diagnosisHistory.slice(0, 6).reverse();

  const labels = last6Months.map(entry => {
    const monthAbbr = entry.month.substring(0, 3);
    return `${monthAbbr}, ${entry.year}`;
  });

  const systolicData = last6Months.map(entry => entry.blood_pressure.systolic.value);
  const diastolicData = last6Months.map(entry => entry.blood_pressure.diastolic.value);

  const ctx = document.getElementById('bp-chart').getContext('2d');

  if (window.bpChart) {
    window.bpChart.destroy();
  }

  window.bpChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Systolic',
          data: systolicData,
          borderColor: '#E66FD2',
          backgroundColor: '#E66FD2',
          pointBackgroundColor: '#E66FD2',
          pointBorderColor: '#FFFFFF',
          pointBorderWidth: 2,
          pointRadius: 7,
          pointHoverRadius: 9,
          borderWidth: 2,
          tension: 0.4,
          fill: false
        },
        {
          label: 'Diastolic',
          data: diastolicData,
          borderColor: '#8C6FE6',
          backgroundColor: '#8C6FE6',
          pointBackgroundColor: '#8C6FE6',
          pointBorderColor: '#FFFFFF',
          pointBorderWidth: 2,
          pointRadius: 7,
          pointHoverRadius: 9,
          borderWidth: 2,
          tension: 0.4,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: '#FFFFFF',
          titleColor: '#072635',
          bodyColor: '#072635',
          borderColor: '#EDEDED',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 8,
          displayColors: true,
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: ${context.raw} mmHg`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: {
            display: false
          },
          ticks: {
            font: {
              family: "'Manrope', sans-serif",
              size: 12
            },
            color: '#072635'
          }
        },
        y: {
          min: 60,
          max: 180,
          ticks: {
            stepSize: 20,
            font: {
              family: "'Manrope', sans-serif",
              size: 12
            },
            color: '#072635'
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.05)',
            drawBorder: false
          }
        }
      },
      interaction: {
        mode: 'index',
        intersect: false
      }
    }
  });
}

// ============================================
// ERROR HANDLING
// ============================================

function showError(message) {
  const loadingSpinner = document.getElementById('patients-loading');
  if (loadingSpinner) {
    loadingSpinner.innerHTML = `
      <div style="text-align: center; padding: 20px; color: #E53935;">
        <p style="font-weight: 600; margin-bottom: 8px;">Error Loading Data</p>
        <p style="font-size: 13px; color: #707070;">${message}</p>
        <button onclick="initApp()" style="margin-top: 12px; padding: 8px 20px; background: #01F0D0; border: none; border-radius: 20px; font-family: inherit; font-weight: 600; cursor: pointer;">
          Retry
        </button>
      </div>
    `;
  }
}

// ============================================
// APP INITIALIZATION
// ============================================


async function initApp() {
  try {
    const patients = await fetchPatientData();
    const jessica = findJessicaTaylor(patients);

    populatePatientsList(patients, jessica.name);

    populatePatientProfile(jessica);

    const latestDiagnosis = jessica.diagnosis_history[0];
    populateVitalSigns(latestDiagnosis);

    createBloodPressureChart(jessica.diagnosis_history);

    populateDiagnosticList(jessica.diagnostic_list);

    populateLabResults(jessica.lab_results);

    document.getElementById('main-content').classList.add('fade-in');
    document.getElementById('patient-profile').classList.add('fade-in');

  } catch (error) {
    console.error('Failed to initialize application:', error);
    showError(error.message || 'Failed to load patient data. Please try again.');
  }
}

document.addEventListener('DOMContentLoaded', initApp);
