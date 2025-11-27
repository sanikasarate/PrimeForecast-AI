// script.js - Handles forecast and fake AI insight

// Generate fake AI-style insight
function generateInsight(forecast) {
    const last = forecast[forecast.length - 1];
    const first = forecast[0];
    const trend = last > first ? "increasing" : last < first ? "decreasing" : "stable";

    return `The forecast shows a ${trend} trend over the next ${forecast.length} periods.
Highest value: ${Math.max(...forecast)}, Lowest value: ${Math.min(...forecast)}.`;
}

// Fetch forecast from backend
async function getForecast() {
    const values = document.getElementById("valuesInput").value
        .split(",")
        .map(Number)
        .filter(v => !isNaN(v));

    const periods = Number(document.getElementById("periodsInput").value);

    if (values.length < 2) {
        alert("Please enter at least 2 numeric values.");
        return;
    }

    try {
        const response = await fetch("http://127.0.0.1:8000/forecast", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ values, periods })
        });

        const data = await response.json();

        // Display forecast
        document.getElementById("result").innerHTML = `
            <h2 class="text-xl font-semibold mt-4">Forecast Result:</h2>
            <p>${data.forecast_result.join(", ")}</p>
        `;

        // Display fake AI insight
        document.getElementById("insightText").innerText = generateInsight(data.forecast_result);

        // Render chart
        const ctx = document.getElementById('forecastChart').getContext('2d');
        if (window.forecastChart) window.forecastChart.destroy();

        window.forecastChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [...Array(data.forecast_result.length).keys()].map(i => `T+${i + 1}`),
                datasets: [{
                    label: 'Forecast',
                    data: data.forecast_result,
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: true },
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    } catch (err) {
        console.error("Error fetching forecast:", err);
        alert("Failed to fetch forecast. Make sure backend is running.");
    }
}
