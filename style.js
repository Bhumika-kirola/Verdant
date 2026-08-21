document.addEventListener("DOMContentLoaded", function () {
	const getStartedButton = document.querySelector(".mainstart");

	if (getStartedButton) {
		getStartedButton.addEventListener("click", function () {
			window.location.href = "get_started.html";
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