
const data = {
  customer: {
    "B1234XYZ": { "2023": 1, "2024": 2 },
    "D5678ABC": { "2022": 3, "2023": 1, "2024": 1 },
  },
  company: {
    "Syncrum": { "impact": "syncrum-impact.jpeg", "certificate": "syncrum-certificate.jpeg" },
    "Timex": { "impact": "timex-impact.jpeg", "certificate": "timex-certificate.jpeg" },
    "Selog": { "impact": "selog-impact.jpeg", "certificate": "selog-certificate.jpeg" }
  }
};
console.log('Loaded data:', data);

const fuelType = document.getElementById('fuelType');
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

// Toggle UI based on user type
function updateUserTypeUI() {
  const type = userType.value;
  const customerContainer = document.getElementById('customerContainer');
  const businessContainer = document.getElementById('businessContainer');
  if (type === 'Customer') {
    customerContainer.style.display = '';
    businessContainer.style.display = 'none';
  } else {
    customerContainer.style.display = 'none';
    businessContainer.style.display = '';
  }
}

// Populate company datalist from data.company
function populateCompanyList() {
  // clear existing options
  companyList.innerHTML = '';
  for (const name of Object.keys(data.company)) {
    const option = document.createElement('option');
    option.value = name;
    companyList.appendChild(option);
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
  donationAmount.textContent = (treeCount * 60000).toLocaleString('id-ID');
}

function updateVehicleData() {
  const type = userType ? userType.value : 'Customer';
  if (type === 'Customer') {
    const plate = plateNumber.value.trim().toUpperCase();
    console.log('Plate entered:', plate);
    console.log('Current customer data:', data.customer);
    if (!data.customer || Object.keys(data.customer).length === 0) {
      console.warn('Customer data not loaded yet.');
      donatedTrees.textContent = '0';
      offsetCO2.textContent = '0';
      return;
    }
    if (data.customer[plate]) {
      const yearlyData = data.customer[plate];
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
    donatedTrees.textContent = totalTrees;
    offsetCO2.textContent = totalCO2;
    } else {
      console.log('Plate not found in customer data');
      donatedTrees.textContent = '0';
      offsetCO2.textContent = '0';
    }
  } else {
    // Business selected: lookup company
    const cname = companyName.value.trim();
    console.log('Company selected:', cname);
    if (!data.company || Object.keys(data.company).length === 0) {
      console.warn('Company data not loaded yet.');
      donatedTrees.textContent = '0';
      offsetCO2.textContent = '0';
      return;
    }
    if (data.company[cname]) {
      const comp = data.company[cname];
      // If company stores impact as kg CO2 offsetted and certificate path
      const totalTrees = comp.trees || 0;
      const totalCO2 = comp.impact || 0;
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
  donationAmount.textContent = (treeCount * 60000).toLocaleString('id-ID');
});

plateNumber.addEventListener('input', updateVehicleData);
userType.addEventListener('change', () => {
  updateUserTypeUI();
  updateVehicleData();
});

companyName.addEventListener('input', updateVehicleData);

// Initial setup
updateUserTypeUI();
populateCompanyList();