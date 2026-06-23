




// Initialize map centered exactly on India coordinates
const map = L.map('map').setView([20.5937, 78.9629], 5);

// Add standard OpenStreetMap layer
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

let currentHighlightLayer = null;

// Handle the "Go" button action
document.getElementById('go-btn').addEventListener('click', () => {
    const typedState = document.getElementById('state-input').value.trim().toLowerCase();

    if (typedState === "") {
        alert("Please type a state name!");
        return;
    }

    // Clear old highlights
    if (currentHighlightLayer) {
        map.removeLayer(currentHighlightLayer);
    }

    // Draw the new state highlight boundary
    currentHighlightLayer = L.geoJSON(indiaStatesData, {
        filter: function(feature) {
            return feature.properties.NAME_1.toLowerCase() === typedState;
        },
        style: {
            color: '#ff3333',     // Red outline boundary color
            weight: 3,
            fillColor: '#ff6666', // Shaded inside fill color
            fillOpacity: 0.4
        }
    }).addTo(map);
});


/* ==========================================================================
   DEPENDENT STATE & CITY DROPDOWN SYSTEM
   ========================================================================== */

// Comprehensive mapping of all 28 States & 8 UTs with 5 major cities each
const locationData = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Tirupati"],
  "Arunachal Pradesh": ["Itanagar", "Naharlagun", "Pasighat", "Aalo", "Tawang"],
  "Assam": ["Guwahati", "Dibrugarh", "Silchar", "Jorhat", "Nagaon"],
  "Bihar": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia"],
  "Chhattisgarh": ["Raipur", "Bhilai", "Bilaspur", "Korba", "Rajnandgaon"],
  "Goa": ["Panaji", "Margao", "Vasco da Gama", "Mapusa", "Ponda"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar"],
  "Haryana": ["Gurugram", "Faridabad", "Panipat", "Ambala", "Hisar"],
  "Himachal Pradesh": ["Shimla", "Dharamshala", "Solan", "Mandi", "Balanpru"],
  "Jharkhand": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Deoghar"],
  "Karnataka": ["Bengaluru", "Hubballi", "Mysuru", "Mangaluru", "Belagavi"],
  "Kerala": ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Jabalpur", "Gwalior", "Ujjain"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Thane", "Nashik"],
  "Manipur": ["Imphal", "Thoubal", "Kakching", "Ukhrul", "Churachandpur"],
  "Meghalaya": ["Shillong", "Tura", "Jowai", "Nongpoh", "Cherrapunji"],
  "Mizoram": ["Aizawl", "Lunglei", "Champhai", "Serchhip", "Kolasib"],
  "Nagaland": ["Dimapur", "Kohima", "Mokokchung", "Tuensang", "Wokha"],
  "Odisha": ["Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Kota", "Udaipur", "Bikaner"],
  "Sikkim": ["Gangtok", "Namchi", "Geyzing", "Mangan", "Singtam"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Trichy", "Salem"],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Khammam", "Karimnagar"],
  "Tripura": ["Agartala", "Dharmanagar", "Udaipur", "Kailasahar", "Ambassa"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Ghaziabad", "Agra", "Varanasi"],
  "Uttarakhand": ["Dehradun", "Haridwar", "Haldwani", "Roorkee", "Rudrapur"],
  "West Bengal": ["Kolkata", "Asansol", "Siliguri", "Durgapur", "Howrah"],
  "Andaman and Nicobar Islands": ["Port Blair", "Garacharma", "Bambooflat", "Prothrapur", "Mayabunder"],
  "Chandigarh": ["Chandigarh", "Manimajra"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Diu", "Silvassa", "Amli", "Dadra"],
  "Delhi": ["New Delhi", "Dwarka", "Rohini", "Vasant Kunj", "Saket"],
  "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla", "Kathua"],
  "Ladakh": ["Leh", "Kargil"],
  "Lakshadweep": ["Kavaratti", "Agatti", "Andrott", "Amini", "Minicoy"],
  "Puducherry": ["Puducherry", "Karaikal", "Ozhukarai", "Mahe", "Yanam"]
};

const statesList = Object.keys(locationData);

// DOM Selection
const stateInput = document.getElementById('state-input');
const stateDropdown = document.getElementById('dropdown-list');
const cityInput = document.getElementById('city-input');
const cityDropdown = document.getElementById('city-dropdown-list');

let stateFocusIndex = -1;
let cityFocusIndex = -1;

/* --- STATE DROPDOWN FUNCTIONALITY --- */
stateInput.addEventListener('input', function() {
  const value = this.value.toLowerCase();
  stateDropdown.innerHTML = '';
  stateFocusIndex = -1;
  
  // Reset city layout if state changes or is wiped
  cityInput.value = '';
  cityInput.disabled = true;
  cityInput.placeholder = "First select a state...";
  cityDropdown.innerHTML = '';

  if (!value) { stateDropdown.style.display = 'none'; return; }

  const filteredStates = statesList.filter(s => s.toLowerCase().includes(value));
  if (filteredStates.length > 0) {
    stateDropdown.style.display = 'block';
    filteredStates.forEach((state) => {
      const item = document.createElement('div');
      item.classList.add('dropdown-item');
      item.innerText = state;
      
      item.addEventListener('mousedown', (e) => {
        e.preventDefault();
        selectState(state);
      });
      stateDropdown.appendChild(item);
    });
  } else { stateDropdown.style.display = 'none'; }
});

stateInput.addEventListener('keydown', function(e) {
  let items = stateDropdown.getElementsByClassName('dropdown-item');
  if (!items.length) return;

  if (e.key === "ArrowDown") {
    stateFocusIndex++;
    if (stateFocusIndex >= items.length) stateFocusIndex = 0;
    handleActiveItem(items, stateFocusIndex);
  } else if (e.key === "ArrowUp") {
    stateFocusIndex--;
    if (stateFocusIndex < 0) stateFocusIndex = items.length - 1;
    handleActiveItem(items, stateFocusIndex);
  } else if (e.key === "Enter" || e.key === "Tab") {
    if (stateFocusIndex > -1 && items[stateFocusIndex]) {
      e.preventDefault();
      selectState(items[stateFocusIndex].innerText);
    }
  }
});

function selectState(stateName) {
  stateInput.value = stateName;
  stateDropdown.style.display = 'none';
  
  // Unlock city field cleanly
  cityInput.disabled = false;
  cityInput.placeholder = "Type a city... (Optional)";
  cityInput.focus();
}

/* --- DEPENDENT CITY DROPDOWN FUNCTIONALITY --- */
cityInput.addEventListener('input', function() {
  const value = this.value.toLowerCase();
  cityDropdown.innerHTML = '';
  cityFocusIndex = -1;

  const activeState = stateInput.value;
  if (!activeState || !locationData[activeState]) return;

  if (!value) {
    showAllCities(locationData[activeState]);
    return;
  }

  const filteredCities = locationData[activeState].filter(c => c.toLowerCase().includes(value));
  if (filteredCities.length > 0) {
    cityDropdown.style.display = 'block';
    filteredCities.forEach((city) => {
      const item = document.createElement('div');
      item.classList.add('dropdown-item');
      item.innerText = city;
      
      item.addEventListener('mousedown', (e) => {
        e.preventDefault();
        selectCity(city);
      });
      cityDropdown.appendChild(item);
    });
  } else { cityDropdown.style.display = 'none'; }
});

// FIXED: Pop open immediately on mousedown when clicking into empty unlocked city box
cityInput.addEventListener('mousedown', function(e) {
  const activeState = stateInput.value;
  if (activeState && locationData[activeState] && !this.value) {
    e.preventDefault(); // Stop default focus system battles
    showAllCities(locationData[activeState]);
  }
});

function showAllCities(citiesArray) {
  cityDropdown.innerHTML = '';
  cityDropdown.style.display = 'block';
  citiesArray.forEach((city) => {
    const item = document.createElement('div');
    item.classList.add('dropdown-item');
    item.innerText = city;
    
    item.addEventListener('mousedown', (e) => {
      e.preventDefault();
      selectCity(city);
    });
    cityDropdown.appendChild(item);
  });
}

cityInput.addEventListener('keydown', function(e) {
  let items = cityDropdown.getElementsByClassName('dropdown-item');
  if (!items.length) return;

  if (e.key === "ArrowDown") {
    cityFocusIndex++;
    if (cityFocusIndex >= items.length) cityFocusIndex = 0;
    handleActiveItem(items, cityFocusIndex);
  } else if (e.key === "ArrowUp") {
    cityFocusIndex--;
    if (cityFocusIndex < 0) cityFocusIndex = items.length - 1;
    handleActiveItem(items, cityFocusIndex);
  } else if (e.key === "Enter" || e.key === "Tab") {
    if (cityFocusIndex > -1 && items[cityFocusIndex]) {
      e.preventDefault();
      selectCity(items[cityFocusIndex].innerText);
    }
  }
});

function selectCity(cityName) {
  cityInput.value = cityName;
  cityDropdown.style.display = 'none';
  document.getElementById('go-btn').focus(); 
}

/* --- SHARED UTILITIES --- */
function handleActiveItem(items, index) {
  for (let i = 0; i < items.length; i++) {
    items[i].classList.remove("active");
  }
  items[index].classList.add("active");
  items[index].scrollIntoView({ block: 'nearest' });
}

/* --- UPDATED GLOBAL CLICK HANDLER --- */
document.addEventListener('mousedown', (e) => {
  if (e.target !== stateInput && !stateDropdown.contains(e.target)) {
    stateDropdown.style.display = 'none';
  }
  if (e.target !== cityInput && !cityDropdown.contains(e.target)) {
    cityDropdown.style.display = 'none';
  }
});