document.addEventListener('DOMContentLoaded', () => {

    // --- 1. DONNÉES DE RÉFÉRENCE ---
    const DATA_RATIOS = { // Go par heure
        'streaming-hd': 3.0,
        'streaming-4k': 8.0,
        'social-media': 0.5,
        'video-call': 1.2,
        'browsing': 0.2
    };

    const KWH_PER_GB = 0.03; // kWh par Go (estimation sourcée)

    const CARBON_INTENSITY = { // gCO2e par kWh
        'france': 60,
        'germany': 350,
        'usa': 400,
        'belgium': 155,
        'spain': 220,
        'italy': 280,
        'uk': 230,
        'world': 475
    };

    const EQUIVALENTS = {
        car_gco2_per_km: 120,
        tree_kgco2_per_year: 25
    };

    // --- 2. SÉLECTION DES ÉLÉMENTS HTML ---
    const inputs = {
        'streaming-hd': document.getElementById('streaming-hd'),
        'streaming-4k': document.getElementById('streaming-4k'),
        'social-media': document.getElementById('social-media'),
        'video-call': document.getElementById('video-call'),
        'browsing': document.getElementById('browsing')
    };
    const countrySelect = document.getElementById('country');

    const valueSpans = {
        'streaming-hd-value': document.getElementById('streaming-hd-value'),
        'streaming-4k-value': document.getElementById('streaming-4k-value'),
        'social-media-value': document.getElementById('social-media-value'),
        'video-call-value': document.getElementById('video-call-value'),
        'browsing-value': document.getElementById('browsing-value'),
    };

    const resultElements = {
        co2: document.getElementById('co2-value'),
        car: document.getElementById('car-value'),
        tree: document.getElementById('tree-value'),
        data: document.getElementById('data-value'),
        energy: document.getElementById('energy-value')
    };

    // --- 3. FONCTION DE CALCUL PRINCIPALE ---
    function calculateFootprint() {
        // Calcul des données annuelles
        let annualData = 0;
        for (const key in inputs) {
            const weeklyHours = parseFloat(inputs[key].value);
            annualData += weeklyHours * DATA_RATIOS[key] * 52; // 52 semaines par an
        }

        // Calcul de l'énergie annuelle
        const annualEnergy = annualData * KWH_PER_GB;

        // Calcul des émissions de CO2 annuelles
        const selectedCountry = countrySelect.value;
        const intensity = CARBON_INTENSITY[selectedCountry];
        const annualCO2_kg = (annualEnergy * intensity) / 1000; // en kg

        // Calcul des équivalences
        const carKm = (annualCO2_kg * 1000) / EQUIVALENTS.car_gco2_per_km;
        const treesNeeded = annualCO2_kg / EQUIVALENTS.tree_kgco2_per_year;

        // --- 4. AFFICHAGE DES RÉSULTATS ---
        resultElements.co2.textContent = annualCO2_kg.toFixed(0);
        resultElements.car.textContent = carKm.toFixed(0);
        resultElements.tree.textContent = treesNeeded.toFixed(1);
        resultElements.data.textContent = annualData.toFixed(0);
        resultElements.energy.textContent = annualEnergy.toFixed(0);
    }

    // --- 5. GESTION DES ÉVÉNEMENTS ---
    // Mettre à jour les calculs à chaque changement de slider ou de pays
    for (const key in inputs) {
        inputs[key].addEventListener('input', () => {
            // Mettre à jour le texte à côté du slider
            valueSpans[`${key}-value`].textContent = `${inputs[key].value} h`;
            calculateFootprint();
        });
    }
    countrySelect.addEventListener('change', calculateFootprint);

    // Lancer un premier calcul au chargement de la page
    calculateFootprint();
});