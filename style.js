document.addEventListener("DOMContentLoaded", function () {
  const getStartedButton = document.querySelector(".mainstart");
  const contactUsButton = document.querySelector('.contact-us'); // make sure your HTML has this class!
  const aboutMenu = document.getElementById('aboutMenu');
  const contactMenu = document.getElementById('contactMenu');

  if (getStartedButton) {
    getStartedButton.addEventListener("click", function () {
      window.location.href = "get_started.html";
    });
  }

  // ✅ Contact Us button → About section
  if (contactUsButton) {
    contactUsButton.addEventListener('click', (e) => {
      e.preventDefault();
      contactMenu.style.display = 'none';
      aboutMenu.style.display = 'flex';
    });
  }

  initializeSatelliteViewer();
});


//--------------------------------the feild--------------------------
function initializeSatelliteViewer() {
	const viewerRoot = document.querySelector(".interactive-viewer");
	const viewerTrack = document.querySelector(".viewer-scroll-track");
	const screen = document.getElementById("satellite-screen");
	const layerImage = document.getElementById("layer-image");
	const resolutionBadge = document.getElementById("resolution-badge");
	const layerLabel = document.getElementById("layer-label");
	const legendRange = document.getElementById("legend-range");
	const legendMin = document.getElementById("legend-min");
	const legendMax = document.getElementById("legend-max");
	const legendScale = document.getElementById("legend-scale");
	const chartPanel = document.querySelector(".chart-panel");
	const controls = document.querySelectorAll("[data-view]");
	const storyItems = document.querySelectorAll(".story-item");

	if (!viewerRoot || !viewerTrack || !screen || !layerImage || !resolutionBadge || !layerLabel || !legendRange || !legendMin || !legendMax || !legendScale || !chartPanel || !controls.length || !storyItems.length) {
		return;
	}

	let swapVersion = 0;
	let fallbackImage = layerImage.getAttribute("src") || "assets/img/2.avif";
	let currentLayer = "";
	let ticking = false;

	function restartClassAnimation(element, className) {
		element.classList.remove(className);
		void element.offsetWidth;
		element.classList.add(className);
	}

	const layerData = {
		"true-color": {
			image: "assets/img/2.avif",
			badge: "3M DATA",
			label: "PlanetScope (RGB)",
			viewClass: "view-true-color",
			rangeMin: "",
			rangeMax: "",
			rangeClass: ""
		},
		"vegetation-index": {
			image: "assets/img/landscape1.avif",
			badge: "3M DATA",
			label: "PlanetScope (NDVI)",
			viewClass: "view-vegetation-index",
			rangeMin: "0",
			rangeMax: "1",
			rangeClass: "ndvi"
		},
		"soil-water-content": {
			image: "assets/logo/soilwatercontent.png",
			badge: "20M DATA",
			label: "Soil Water Content",
			viewClass: "view-soil-water-content",
			rangeMin: "0.1",
			rangeMax: "0.3",
			rangeClass: "soil"
		},
		"land-surface-temperature": {
			image: "assets/img/2.avif",
			badge: "20M DATA",
			label: "Land Surface Temperature",
			viewClass: "view-land-surface-temperature",
			rangeMin: "300",
			rangeMax: "330",
			rangeClass: "lst"
		},
		"crop-biomass": {
			image: "assets/img/landscape1.avif",
			badge: "10M DATA",
			label: "Crop Biomass",
			viewClass: "view-crop-biomass",
			rangeMin: "0",
			rangeMax: "1",
			rangeClass: "biomass"
		}
	};

	const layerOrder = ["true-color", "vegetation-index", "soil-water-content", "land-surface-temperature", "crop-biomass"];

	function setActiveLayer(viewKey) {
		const nextLayer = layerData[viewKey];
		if (!nextLayer) {
			return;
		}
		if (currentLayer === viewKey) {
			return;
		}
		currentLayer = viewKey;

		swapVersion += 1;
		const currentVersion = swapVersion;

		controls.forEach((control) => {
			const isActive = control.dataset.view === viewKey;
			control.classList.toggle("active", isActive);
			if (control.getAttribute("role") === "tab") {
				control.setAttribute("aria-selected", String(isActive));
			}
		});

		const activeIndex = layerOrder.indexOf(viewKey);
		storyItems.forEach((item, index) => {
			item.classList.remove("past", "future");
			if (index < activeIndex) {
				item.classList.add("past");
			} else if (index > activeIndex) {
				item.classList.add("future");
			}
		});

		screen.className = "satellite-screen " + nextLayer.viewClass;
		resolutionBadge.textContent = nextLayer.badge;
		layerLabel.textContent = nextLayer.label;
		viewerRoot.classList.toggle("biomass-active", viewKey === "crop-biomass");

		legendScale.className = "legend-scale";
		if (nextLayer.rangeClass) {
			legendScale.classList.add(nextLayer.rangeClass);
		}
		legendMin.textContent = nextLayer.rangeMin;
		legendMax.textContent = nextLayer.rangeMax;
		legendRange.classList.toggle("is-hidden", nextLayer.rangeMin === "" && nextLayer.rangeMax === "");

		if (viewKey === "crop-biomass") {
			restartClassAnimation(chartPanel, "is-animating");
		} else {
			chartPanel.classList.remove("is-animating");
		}

		layerImage.style.opacity = "0";

		const preloader = new Image();
		preloader.onload = function () {
			if (currentVersion !== swapVersion) {
				return;
			}
			layerImage.src = nextLayer.image;
			fallbackImage = nextLayer.image;
		};
		preloader.onerror = function () {
			if (currentVersion !== swapVersion) {
				return;
			}
			layerImage.src = fallbackImage;
			layerImage.style.opacity = "1";
		};
		preloader.src = nextLayer.image;
	}

	layerImage.addEventListener("load", function () {
		layerImage.style.opacity = "1";
	});

	controls.forEach((control) => {
		control.addEventListener("click", function () {
			const viewKey = control.dataset.view;
			setActiveLayer(viewKey);

			const selectedIndex = layerOrder.indexOf(viewKey);
			if (selectedIndex === -1) {
				return;
			}

			const trackRect = viewerTrack.getBoundingClientRect();
			const trackStart = window.scrollY + trackRect.top;
			const totalScroll = Math.max(viewerTrack.offsetHeight - window.innerHeight, 1);
			const segment = totalScroll / layerOrder.length;
			const targetTop = trackStart + segment * selectedIndex;

			window.scrollTo({
				top: targetTop,
				behavior: "smooth"
			});
		});
	});

	function updateLayerFromScroll() {
		const rect = viewerTrack.getBoundingClientRect();
		const totalScrollable = Math.max(rect.height - window.innerHeight, 1);
		const traversed = Math.min(Math.max(-rect.top, 0), totalScrollable);
		const progress = traversed / totalScrollable;
		const index = Math.min(layerOrder.length - 1, Math.floor(progress * layerOrder.length));

		setActiveLayer(layerOrder[index]);
	}

	function onScroll() {
		if (ticking) {
			return;
		}
		ticking = true;
		requestAnimationFrame(() => {
			updateLayerFromScroll();
			ticking = false;
		});
	}

	window.addEventListener("scroll", onScroll, { passive: true });
	window.addEventListener("resize", onScroll);

	const viewerObserver = new IntersectionObserver(
		(entries, observer) => {
			entries.forEach((entry) => {
				if (!entry.isIntersecting) {
					return;
				}
				viewerRoot.classList.add("in-view");
				observer.unobserve(entry.target);
			});
		},
		{ threshold: 0.25 }
	);

	viewerObserver.observe(viewerRoot);

	setActiveLayer("true-color");
	onScroll();
}


const servicesMenu = document.getElementById('servicesMenu');
const blogMenu = document.getElementById('blogMenu');
const aboutMenu = document.getElementById('aboutMenu');
const contactMenu = document.getElementById('contactMenu');
const contactLink = document.getElementById('contactLink');
const menuLinks = document.querySelectorAll('.root-middle li a');

menuLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    const text = e.target.textContent.trim();
    e.preventDefault();

    // Hide all menus
    servicesMenu.style.display = 'none';
    blogMenu.style.display = 'none';
    aboutMenu.style.display = 'none';
    contactMenu.style.display = 'none';

    // Show the one clicked
    if (text === 'Services') {
      servicesMenu.style.display = 'flex';
    } else if (text === 'Blog') {
      blogMenu.style.display = 'flex';
    } else if (text === 'About') {
      aboutMenu.style.display = 'flex';
    } else if (text === 'Contact') {
      contactMenu.style.display = 'flex';
    }
  });
});

contactLink.addEventListener('click', () => {
  contactMenu.style.display = 'none';
  aboutMenu.style.display = 'flex';
});


menuLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    const text = e.target.textContent.trim();
    if (text === 'Services') {
      e.preventDefault();
      servicesMenu.style.display = 'flex';
      blogMenu.style.display = 'none';
    } else if (text === 'Blog') {
      e.preventDefault();
      blogMenu.style.display = 'flex';
      servicesMenu.style.display = 'none';
    } else {
      servicesMenu.style.display = 'none';
      blogMenu.style.display = 'none';
    }
  });
});

// Hide dropdown when clicking outside
document.addEventListener('click', (e) => {
  if (!e.target.closest('.root-middle') && !e.target.closest('.dropdown-overlay')) {
    servicesMenu.style.display = 'none';
    blogMenu.style.display = 'none';
  }
});




const serviceTexts = {
  model: {
    text: "The model training panel is designed to give agricultural experts access to advanced machine learning workflows without requiring deep programming knowledge. By integrating Random Forest and XGBoost, two of the most widely used algorithms in predictive analytics, the panel allows users to experiment with different approaches to crop modeling. Random Forest excels at handling complex, non‑linear relationships, while XGBoost provides speed and efficiency for large datasets. Together, they create a balanced environment where farmers and researchers can compare outcomes, refine parameters, and build models that are both accurate and interpretable. Beyond technical training, the panel also emphasizes usability, offering visual feedback, error metrics, and performance dashboards that make the process transparent. This empowers decision‑makers to trust the models they deploy in real‑world farming scenarios.",
    images: ["assets/img/model training.png", "assets/img/mm.png"]
  },
  crop: {
    text: "The crop classification map provides a dynamic, zone‑based dashboard that transforms raw satellite imagery into actionable insights. By segmenting farmland into distinct crop categories, the dashboard allows farmers to visualize the distribution of crops across their land. This is particularly useful for monitoring crop rotation, identifying underperforming zones, and planning resource allocation. The dashboard is interactive, enabling users to zoom into specific regions, overlay historical data, and compare seasonal changes. It also integrates with external datasets such as soil quality and irrigation schedules, giving a holistic view of agricultural activity. For large‑scale operations, the classification map becomes a strategic tool, helping managers coordinate across multiple farms and ensuring that every hectare is optimized for productivity.",
    images: ["assets/img/crop classification map 1.png", "assets/img/crop classification map 2.png"]
  },
  spectral: {
    text: "Spectral analysis and NDVI (Normalized Difference Vegetation Index) are critical tools for monitoring vegetation health. This panel generates time series graphs that track changes in spectral signatures and NDVI values over weeks, months, or even years. Farmers can use these graphs to detect early signs of crop stress, evaluate the effectiveness of interventions, and plan harvests more accurately. The time series approach adds depth by showing not just a snapshot of crop health, but the trajectory of growth and decline. This helps identify long‑term patterns such as recurring seasonal stress or gradual soil degradation. By combining spectral data with NDVI, the panel provides a comprehensive view of plant vitality, offering both precision and context for agricultural decision‑making.",
    images: ["assets/img/time2.jfif", "assets/img/time1.jfif"]
  },
  moisture: {
    text: "Water availability is one of the most critical factors in farming, and the moisture stress index provides a clear measure of how crops are responding to current conditions. By analyzing satellite imagery, soil moisture sensors, and weather data, the index highlights areas where crops are under stress due to insufficient or excessive water. Farmers can use this information to adjust irrigation schedules, prioritize vulnerable zones, and conserve resources. The index is particularly valuable in regions prone to drought, where efficient water management can mean the difference between success and failure. It also supports sustainability by reducing waste and ensuring that water is used where it is most needed. Over time, the moisture stress index helps build resilience, allowing farms to adapt to changing climate conditions.",
    images: ["assets/img/moisture stress 1.jfif", "assets/img/moisture stress 2.jfif"]
  },
  penman: {
    text: "Evapotranspiration is a key process in agriculture, representing the combined loss of water through soil evaporation and plant transpiration. The Penman–Monteith method is widely regarded as the gold standard for calculating evapotranspiration, and this panel brings that precision into everyday farming. By integrating weather data such as temperature, humidity, wind speed, and solar radiation, the panel provides accurate estimates of water demand. Farmers can use this information to schedule irrigation more effectively, ensuring that crops receive the right amount of water at the right time. The budget also supports long‑term planning by highlighting seasonal variations and predicting future water needs. For regions facing water scarcity, the Penman–Monteith budget is an essential tool for balancing productivity with sustainability.",
    images: ["assets/img/penman 1.jfif", "assets/img/penman 2.jfif"]
  },
  importance: {
    text: "Artificial intelligence models can be powerful, but they often operate as 'black boxes,' leaving users uncertain about how predictions are made. The feature importance matrix addresses this challenge by showing which variables have the greatest influence on model outcomes. For example, it might reveal that soil moisture is a stronger predictor of yield than temperature, or that pest activity has a significant impact on disease detection. This transparency builds trust in AI systems and helps farmers focus on the most critical factors affecting their crops. The matrix also supports model refinement, allowing researchers to adjust inputs and improve accuracy. By making AI more interpretable, the feature importance matrix bridges the gap between advanced technology and practical farming.",
    images: ["assets/img/ai model 1.png", "assets/img/ai model 2.png"]
  },
  weather: {
    text: "Weather is one of the most unpredictable elements in agriculture, and the weather intelligence panel provides farmers with the tools to anticipate and adapt. By integrating real‑time data with forecasts, the panel offers insights into rainfall, temperature, wind patterns, and extreme events. Farmers can use this information to plan planting schedules, protect crops from adverse conditions, and optimize resource use. The panel also includes predictive analytics, helping users prepare for long‑term climate trends. For example, it might highlight an increased risk of drought in the coming season or predict a higher likelihood of storms during harvest. By combining immediate updates with strategic foresight, the weather intelligence panel empowers farmers to make proactive decisions that safeguard their livelihoods.",
    images: ["assets/img/wip1.jfif", "assets/img/wip2.jfif"]
  },
  heatmap: {
    text: "The agricultural and threat heatmap provides a visual representation of both activity and risk. By overlaying data on crop growth, pest infestations, disease outbreaks, and environmental hazards, the heatmap creates a comprehensive picture of farm health. Farmers can quickly identify hotspots where intervention is needed, whether it’s applying pesticides, adjusting irrigation, or reinforcing soil protection. The heatmap also supports collaboration, allowing multiple stakeholders to share insights and coordinate responses. For large‑scale operations, it becomes a strategic tool for managing risk across diverse regions. By highlighting vulnerabilities alongside strengths, the heatmap ensures that farmers can act quickly and effectively to protect their yields.",
    images: ["assets/img/heat.jfif", "assets/img/heat1.jfif"]
  },
  satellite: {
    text: "Satellite imagery has revolutionized agriculture, and the zone‑wise live activity panel brings that power directly to farmers. By streaming real‑time images segmented by zones, the panel allows users to monitor crop growth, land use changes, and environmental conditions as they happen. This immediacy is invaluable for detecting issues early, such as pest outbreaks or irrigation failures. Farmers can also use the live feed to verify the effectiveness of interventions, ensuring that resources are being used efficiently. Over time, the panel builds a rich archive of imagery, supporting long‑term analysis and planning. By combining real‑time monitoring with historical context, the zone‑wise satellite activity panel provides a comprehensive view of agricultural dynamics, empowering farmers to make informed decisions every day.",
    images: ["assets/img/livesat1.jfif", "assets/img/liv sat 2.jfif" ]
  }
};


items.forEach(item => {
  item.addEventListener('mouseenter', () => {
    const key = item.getAttribute('data-target');
    const service = serviceTexts[key];
    dropdownText.innerHTML = `
      <div class="service-detail show">
        <p>${service.text}</p>
        <div class="service-images">
          <img src="${service.images[0]}" alt="${key} image 1">
          <img src="${service.images[1]}" alt="${key} image 2">
        </div>
      </div>
    `;
  });
});



// Slideshow logic
const slides = document.querySelectorAll('.slideshow-container .slide');
let currentSlide = 0;

function showSlide(index) {
  slides.forEach((slide, i) => {
    slide.classList.remove('show');
    if (i === index) slide.classList.add('show');
  });
}

function nextSlide() {
  currentSlide = (currentSlide + 1) % slides.length;
  showSlide(currentSlide);
}

// Change image every 1 second
setInterval(nextSlide, 2000);

// Initialize
showSlide(currentSlide);






// Toggle menus
menuLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    const text = e.target.textContent.trim();
    e.preventDefault();

    // Hide all menus first
    servicesMenu.style.display = 'none';
    blogMenu.style.display = 'none';
    aboutMenu.style.display = 'none';
    contactMenu.style.display = 'none';

    // Show the one clicked
    if (text === 'Services') {
      servicesMenu.style.display = 'flex';
    } else if (text === 'Blog') {
      blogMenu.style.display = 'flex';
    } else if (text === 'About') {
      aboutMenu.style.display = 'flex';
    } else if (text === 'Contact') {
      contactMenu.style.display = 'flex';
    }
  });
});

// Hide dropdown when clicking outside
document.addEventListener('click', (e) => {
  if (!e.target.closest('.root-middle') && !e.target.closest('.dropdown-overlay')) {
    servicesMenu.style.display = 'none';
    blogMenu.style.display = 'none';
    aboutMenu.style.display = 'none';
    contactMenu.style.display = 'none';
  }
});

contactLink.addEventListener('click', () => {
  contactMenu.style.display = 'none';
  aboutMenu.style.display = 'flex';
});
