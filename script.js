
const userData = {
  customer: {
    "B1234XYZ": {
      "year": { "2023": 1, "2024": 2 },
      "certificate": "B1234XYZ-certificate.jpeg",
    },
    "D5678ABC": {
      "year": { "2022": 3, "2023": 1, "2024": 1 },
      "certificate": "",
    }
  },
  company: {
    "Syncrum": { "impact": "syncrum-impact.jpeg", "certificate": "syncrum-certificate.jpeg" },
    "Timex": { "impact": "", "certificate": "" },
    "Selog": { "impact": "", "certificate": "" }
  }
};
console.log('Loaded userData:', userData);

const carData = {
  customer: {
    "City Car": {
      "Diesel": 10,
      "Gasoline": 15
    }
  },
  company: {
    "Dyna Box": {
      "Diesel": 7      
    },
    "Hino Wing Box": {
      "Diesel": 4
    }
  }
};

// Map UI userType values to internal carData keys
function getTypeKey() {
  const raw = (userType && userType.value) ? userType.value.toLowerCase() : 'customer';
  if (raw === 'business' || raw === 'toyota value chain' || raw === 'company') return 'company';
  return 'customer';
}

const fuelType = document.getElementById('fuelType');
const carType = document.getElementById('carType');
const efficiency = document.getElementById('efficiency');
const distance = document.getElementById('distance');
const co2Result = document.getElementById('co2Result');
const treesNeeded = document.getElementById('treesNeeded');
const donationSlider = document.getElementById('donationSlider');
const donationPercent = document.getElementById('donationPercent');
const donationTrees = document.getElementById('donationTrees');
const donationAmount = document.getElementById('donationAmount');
const userType = document.getElementById('userType');
const plateNumber = document.getElementById('plateNumber');
const companyName = document.getElementById('companyName');
const companyList = document.getElementById('companyList');
const donatedTrees = document.getElementById('donatedTrees');
const offsetCO2 = document.getElementById('offsetCO2');
const efficiencyNote = document.getElementById('efficiencyNote');

// Toggle UI based on user type
function updateUserTypeUI() {
  const type = userType.value;
  const customerContainer = document.getElementById('customerContainer');
  const businessContainer = document.getElementById('businessContainer');
  const summary = document.getElementById('summaryResult');
  const visuals = document.getElementById('companyVisuals');
  if (type === 'Customer') {
    customerContainer.style.display = '';
    businessContainer.style.display = 'none';
    // only show summaryResult if a plate is already entered
    const plateVal = plateNumber && plateNumber.value ? plateNumber.value.trim() : '';
    if (summary) summary.style.display = plateVal ? '' : 'none';
    if (visuals) visuals.style.display = 'none';
  } else {
    customerContainer.style.display = 'none';
    businessContainer.style.display = '';
    if (summary) summary.style.display = 'none';
    // Do not show company visuals immediately when switching to Business; wait until a company is selected
    if (visuals) visuals.style.display = 'none';
  }
}

// Populate company datalist from data.company
function populateCompanyList() {
  // Populate datalist from all companies in userData
  companyList.innerHTML = '';
  if (userData.company) {
    for (const name of Object.keys(userData.company)) {
      const option = document.createElement('option');
      option.value = name;
      companyList.appendChild(option);
    }
  }
}

// Populate carType options based on userType selection
function populateCarTypes() {
  carType.innerHTML = '';
  const typeKey = getTypeKey();
  if (carData[typeKey]) {
    for (const ct of Object.keys(carData[typeKey])) {
      const option = document.createElement('option');
      option.value = ct;
      option.textContent = ct;
      carType.appendChild(option);
    }
    // Trigger population of fuel types for the first carType
    populateFuelTypes();
  }
}

function populateFuelTypes() {
  fuelType.innerHTML = '';
  const typeKey = getTypeKey();
  const ct = carType.value;
  if (carData[typeKey] && carData[typeKey][ct]) {
    for (const ft of Object.keys(carData[typeKey][ct])) {
      const option = document.createElement('option');
      option.value = ft;
      option.textContent = ft;
      fuelType.appendChild(option);
    }
    // Set default efficiency based on the first fuel option
    setDefaultEfficiency();
  }
}

function setDefaultEfficiency() {
  const typeKey = getTypeKey();
  const ct = carType.value;
  const ft = fuelType.value;
  if (carData[typeKey] && carData[typeKey][ct] && carData[typeKey][ct][ft]) {
    const eff = carData[typeKey][ct][ft];
    efficiency.value = eff;
    if (efficiencyNote) {
      efficiencyNote.style.display = '';
      efficiencyNote.textContent = "Below are the default efficiency (km/l) values for the chosen fuel type. You can change this to match your own vehicle's efficiency (km/l).";
    }
    calculateCO2();
  }
}

function calculateCO2() {
  const eff = parseFloat(efficiency.value);
  const dist = parseFloat(distance.value);
  const coef = fuelType.value === 'Bensin' ? 2.22 : 2.6243;
  if (eff > 0 && dist > 0) {
    const co2 = (dist / eff) * coef;
    const trees = Math.ceil(co2 / 30);
    co2Result.textContent = co2.toFixed(2);
    treesNeeded.textContent = trees;
    updateDonation(trees);
  } else {
    co2Result.textContent = '0';
    treesNeeded.textContent = '0';
    updateDonation(0);
  }
}

function updateDonation(trees) {
  const percent = parseInt(donationSlider.value);
  const treeCount = Math.ceil(trees * percent / 100);
  donationPercent.value = percent;
  donationTrees.value = treeCount;
  // flat price per tree for all users
  const perTree = 77000;
  donationAmount.textContent = (treeCount * perTree).toLocaleString('id-ID');
}

function updateVehicleData() {
  const type = userType ? userType.value : 'Customer';
  if (type === 'Customer') {
    const plate = plateNumber.value.trim().toUpperCase();
    console.log('Plate entered:', plate);
    console.log('Current customer data:', userData.customer);
    // If no plate entered, hide entire summaryResult to remove layout gap
    const summaryResultEl = document.getElementById('summaryResult');
    const certImg = document.getElementById('customerCertificateImg');
    const certText = document.getElementById('customerCertificateText');
    if (!plate) {
      if (summaryResultEl) summaryResultEl.style.display = 'none';
      // hide certificate area as well
      if (certImg) certImg.style.display = 'none';
      if (certText) certText.style.display = 'none';
      return;
    }
    if (!userData.customer || Object.keys(userData.customer).length === 0) {
      console.warn('Customer data not loaded yet.');
      if (summaryNumbers) summaryNumbers.style.display = 'none';
      return;
    }
    if (userData.customer[plate]) {
      const entry = userData.customer[plate];
      const yearlyData = entry.year || entry; // support old/new shapes
      console.log('Found yearlyData:', yearlyData);
      const currentYear = new Date().getFullYear();
      let totalTrees = 0;
      let totalCO2 = 0;
      for (const [year, numTrees] of Object.entries(yearlyData)) {
        totalTrees += numTrees;
        const yearDiff = currentYear - parseInt(year);
        if (yearDiff > 0) {
          totalCO2 += yearDiff * numTrees * 30;
        }
      }
  if (summaryResultEl) summaryResultEl.style.display = '';
      donatedTrees.textContent = totalTrees;
      offsetCO2.textContent = totalCO2;
      // show certificate if available
      if (entry.certificate && entry.certificate.trim() !== '') {
        if (certImg) {
          certImg.src = entry.certificate;
          certImg.style.display = '';
        }
        if (certText) certText.style.display = 'none';
      } else {
        if (certImg) certImg.style.display = 'none';
        if (certText) {
          certText.style.display = '';
          certText.textContent = 'No certificate available for this vehicle.';
        }
      }
    } else {
      console.log('Plate not found in customer data');
      if (summaryResultEl) summaryResultEl.style.display = 'none';
      if (certImg) certImg.style.display = 'none';
      if (document.getElementById('customerCertificateText')) document.getElementById('customerCertificateText').style.display = 'none';
    }
  } else {
    // Business selected: lookup company
    const cname = companyName.value.trim();
    console.log('Company selected:', cname);
    if (!userData.company || Object.keys(userData.company).length === 0) {
      console.warn('Company data not loaded yet.');
      donatedTrees.textContent = '0';
      offsetCO2.textContent = '0';
      return;
    }
    if (userData.company[cname]) {
      const comp = userData.company[cname];
      // If company stores impact as kg CO2 offsetted and certificate path
      const totalTrees = comp.trees || 0;
      const totalCO2 = comp.impact || 0;
      // hide summary and show visuals populated with company images
      const summaryEl = document.getElementById('summaryResult');
      const visualsEl = document.getElementById('companyVisuals');
      const impactImg = document.getElementById('companyImpactImg');
      const certImg = document.getElementById('companyCertificateImg');
      if (summaryEl) summaryEl.style.display = 'none';
      if (visualsEl) visualsEl.style.display = '';
      // Only set image src when provided, otherwise show friendly text placeholders
      const impactText = document.getElementById('companyImpactText');
      const certText = document.getElementById('companyCertificateText');
      if (impactImg) {
        if (comp.impact && comp.impact.trim() !== '') {
          impactImg.style.display = '';
          impactImg.src = comp.impact;
          if (impactText) impactText.style.display = 'none';
        } else {
          impactImg.style.display = 'none';
          if (impactText) {
            impactText.style.display = '';
            impactText.textContent = 'No impact status available for this company at the moment.';
          }
        }
      }
      if (certImg) {
        if (comp.certificate && comp.certificate.trim() !== '') {
          certImg.style.display = '';
          certImg.src = comp.certificate;
          if (certText) certText.style.display = 'none';
        } else {
          certImg.style.display = 'none';
          if (certText) {
            certText.style.display = '';
            certText.textContent = 'No certificate available for this company at the moment.';
          }
        }
      }
      donatedTrees.textContent = totalTrees;
      offsetCO2.textContent = totalCO2;
    } else {
      console.log('Company not found in data.company');
      donatedTrees.textContent = '0';
      offsetCO2.textContent = '0';
    }
  }
}

fuelType.addEventListener('change', calculateCO2);
efficiency.addEventListener('input', calculateCO2);
distance.addEventListener('input', calculateCO2);

donationSlider.addEventListener('input', () => {
  const trees = parseInt(treesNeeded.textContent);
  updateDonation(trees);
});

donationPercent.addEventListener('input', () => {
  const percent = parseInt(donationPercent.value);
  donationSlider.value = percent;
  const trees = parseInt(treesNeeded.textContent);
  updateDonation(trees);
});

donationTrees.addEventListener('input', () => {
  const treeCount = parseInt(donationTrees.value);
  const perTree = 77000;
  donationAmount.textContent = (treeCount * perTree).toLocaleString('id-ID');
});

plateNumber.addEventListener('input', updateVehicleData);
userType.addEventListener('change', () => {
  updateUserTypeUI();
  updateVehicleData();
  // When userType changes, repopulate car types
  populateCarTypes();
});

companyName.addEventListener('input', updateVehicleData);

carType.addEventListener('change', () => {
  populateFuelTypes();
});

fuelType.addEventListener('change', () => {
  setDefaultEfficiency();
});

// Initial setup
updateUserTypeUI();
populateCompanyList();
// Populate car and fuel selects initially
populateCarTypes();