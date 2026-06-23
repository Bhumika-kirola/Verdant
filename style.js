document.addEventListener("DOMContentLoaded", function () {
	const getStartedButton = document.querySelector(".mainstart");

	if (!getStartedButton) {
		return;
	}

	getStartedButton.addEventListener("click", function () {
		window.location.href = "get_started.html";
	});
});