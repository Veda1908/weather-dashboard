// Simple working version - NO FORM SUBMISSION
document.addEventListener('DOMContentLoaded', function() {
    const searchBtn = document.getElementById('searchBtn');
    const cityInput = document.getElementById('cityInput');
    
    searchBtn.addEventListener('click', searchWeather);
    cityInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') searchWeather();
    });
    
    function searchWeather() {
        const city = cityInput.value.trim();
        if (!city) return;
        
        fetch(`http://localhost:3000/api/weather?city=${city}`)
            .then(response => response.json())
            .then(data => {
                // Display weather
                document.getElementById('weatherCity').textContent = data.city;
                document.getElementById('weatherTemp').textContent = data.temperature;
                document.getElementById('weatherDesc').textContent = data.description;
                document.getElementById('weatherCard').style.display = 'block';
                document.getElementById('noWeather').style.display = 'none';
                
                // Save search
                fetch('http://localhost:3000/api/searches', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ city: city })
                });
                
                // Reload searches
                loadRecentSearches();
            })
            .catch(error => {
                console.log('Error:', error);
            });
    }
    
    function loadRecentSearches() {
        fetch('http://localhost:3000/api/searches')
            .then(response => response.json())
            .then(searches => {
                const cityList = document.getElementById('cityList');
                cityList.innerHTML = searches.map(search => `
                    <div class="city-item">
                        <div>${search.city}</div>
                        <button onclick="viewSearch('${search.city}')">View</button>
                        <button onclick="deleteSearch('${search.id}')">Delete</button>
                    </div>
                `).join('');
            });
    }
    
    window.viewSearch = function(city) {
        cityInput.value = city;
        searchWeather();
    };
    
    window.deleteSearch = function(id) {
        fetch(`http://localhost:3000/api/searches/${id}`, { method: 'DELETE' })
            .then(() => loadRecentSearches());
    };
    
    // Load initial searches
    loadRecentSearches();
});