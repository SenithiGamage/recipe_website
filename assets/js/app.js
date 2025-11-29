console.log("js loaded!!");

document.addEventListener('DOMContentLoaded', () => {
    // 1. Get DOM Elements
    const searchForm = document.getElementById('search-form');
    const mealInput = document.getElementById('meal-input');
    const randomBtn = document.getElementById('random-btn');
    const categorySelect = document.getElementById('category-select');
    const areaSelect = document.getElementById('area-select');
    const mealResultsContainer = document.getElementById('meal-results');
    const mealDetailsView = document.getElementById('meal-details-view');
    const resultsTitle = document.getElementById('results-title');

    const API_BASE_URL = 'https://www.themealdb.com/api/json/v1/1/';

    function displayMeals(meals, title = "Search Results") {
        mealResultsContainer.innerHTML = '';
        mealDetailsView.style.display = 'none'; // Hide details view
        mealResultsContainer.style.display = 'flex';
        mealResultsContainer.classList.remove('justify-content-center');
        resultsTitle.innerHTML = title;

        const mealsArray = Array.isArray(meals) ? meals : [meals];

        if (!mealsArray || mealsArray.length === 0 || !mealsArray[0]) {
            mealResultsContainer.innerHTML = '<div class="col-12"><p class="text-center fs-5">No recipes found. Try a different search or filter!</p></div>';
            return;
        }

        if (mealsArray.length === 1) {
            // Apply Flexbox centering class
            mealResultsContainer.classList.add('justify-content-center');
        }

        mealsArray.forEach(meal => {
            const col = document.createElement('div');
            col.classList.add('col');

            const imageUrl = meal.strMealThumb || 'placeholder.jpg';

            col.innerHTML = `
                <div class="card shadow-sm h-100 meal-card-custom">
                    <img src="${imageUrl}" class="bd-placeholder-img card-img-top" height="225" alt="${meal.strMeal}" style="object-fit: cover;">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title fw-fw-semibold">${meal.strMeal}</h5>
                        <p class="card-text text-body-secondary mb-3">${meal.strCategory || ''} - ${meal.strArea || ''}</p>
                        <div class="mt-auto">
                            <button type="button" class="btn btn-sm btn-warning w-100 details-btn" data-mealid="${meal.idMeal}">View Recipe</button>
                        </div>
                    </div>
                </div>
            `;

            mealResultsContainer.appendChild(col);
        });

        attachDetailsListeners();
    }

    async function fetchMeals(url, title) {
        mealResultsContainer.innerHTML = `
            <div class="col-12 text-center py-5">
                <div class="spinner-border text-warning" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2 text-secondary">Loading recipes...</p>
            </div>
        `;
        mealResultsContainer.style.display = 'flex';
        mealResultsContainer.classList.remove('justify-content-center');
        resultsTitle.innerHTML = title;

        try {
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            displayMeals(data.meals, title);

        } catch (error) {
            console.error('Fetch error:', error);
            mealResultsContainer.innerHTML = '<div class="col-12"><p class="text-center fs-5 text-danger">Failed to load recipes. Please check your connection.</p></div>';
        }
    }

    async function showMealDetails(mealId) {
        mealResultsContainer.style.display = 'none';
        mealDetailsView.style.display = 'block';
        mealDetailsView.innerHTML = '<h2 class="text-center">Loading full recipe...</h2>';

        try {
            const response = await fetch(`${API_BASE_URL}lookup.php?i=${mealId}`);
            const data = await response.json();
            const meal = data.meals ? data.meals[0] : null;

            console.log("Meal Details API Response:", data);
            console.log("Meal Object:", meal);

            if (meal) {
                let ingredientsList = '';
                for (let i = 1; i <= 20; i++) {
                    const ingredient = meal[`strIngredient${i}`] || '';
                    const measure = meal[`strMeasure${i}`] || '';

                    if (ingredient.trim() !== '') {
                        const displayMeasure = (measure.trim() !== '') ? measure.trim() : 'As required';

                        ingredientsList += `<li class="list-group-item">${displayMeasure} - ${ingredient.trim()}</li>`;
                    }
                }

                mealDetailsView.innerHTML = `
                    <button class="btn btn-secondary mb-4" id="back-to-results-btn">← Back to Results</button>
                    <div class="row g-5">
                        <div class="col-md-6">
                            <h1 class="display-5 fst-italic">${meal.strMeal}</h1>
                            <p class="lead"><strong>Category:</strong> ${meal.strCategory}</p>
                            <p class="lead"><strong>Area:</strong> ${meal.strArea}</p>
                            <img src="${meal.strMealThumb}" class="img-fluid rounded shadow-sm mb-4" alt="${meal.strMeal}">
                            
                            <h3 class="mt-4"><span class="text-warning fw-bold fst-italic">Video Tutorial</span></h3>
                            ${meal.strYoutube ? `<a href="${meal.strYoutube}" target="_blank" class="btn btn-danger">Watch on YouTube</a>` : '<p>No video available.</p>'}
                        </div>

                        <div class="col-md-6">
                            <h3><span class="text-warning fw-bold fst-italic">Ingredients & Measurements</span></h3>
                            <ul class="list-group mb-4">${ingredientsList}</ul>

                            <h3><span class="text-warning fw-bold fst-italic">Instructions</span></h3>
                            <p>${meal.strInstructions}</p>
                        </div>
                    </div>
                `;

                document.getElementById('back-to-results-btn').addEventListener('click', () => {
                    mealDetailsView.style.display = 'none';
                    mealResultsContainer.style.display = 'flex';
                });

            } else {
                mealDetailsView.innerHTML = '<h2 class="text-center">Recipe details not found.</h2>';
            }

        } catch (error) {
            console.error('Error fetching details:', error);
            mealDetailsView.innerHTML = '<h2 class="text-center">Sorry, could not load the recipe details.</h2>';
        }
    }

    // Function to fetch 10 random meals concurrently
    async function loadRandomMeals() {
        const promises = [];
        const randomUrl = `${API_BASE_URL}random.php`;

        for (let i = 0; i < 10; i++) {
            promises.push(fetch(randomUrl).then(res => res.json()));
        }

        try {
            const results = await Promise.all(promises);

            const randomMeals = results.flatMap(data => data.meals || []);

            displayMeals(randomMeals, 'Top <span class="text-warning">Recipes</span>');
        } catch (error) {
            console.error('Error loading random meals:', error);
            mealResultsContainer.innerHTML = '<div class="col-12"><p class="text-center fs-5 text-danger">Failed to load initial random recipes.</p></div>';
        }
    }

    function attachDetailsListeners() {
        document.querySelectorAll('.details-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const mealId = e.target.dataset.mealid;
                showMealDetails(mealId);
            });
        });
    }

    // 1 & 5. Meal Search Functionality (by name or ingredient)
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = mealInput.value.trim();
        if (query) {
            const searchUrl = `${API_BASE_URL}search.php?s=${query}`;
            fetchMeals(searchUrl, `Search Results for "${query}"`);
            mealResultsContainer.scrollIntoView({ behavior: 'smooth' });
            mealInput.value = '';
        } else {
            alert('Please enter a meal name or ingredient.');
        }
    });

    // 2. Random Meal Generator
    randomBtn.addEventListener('click', () => {
        const randomUrl = `${API_BASE_URL}random.php`;
        fetchMeals(randomUrl, `Your Random <span class="text-warning">Recipe</span>`);
        mealResultsContainer.scrollIntoView({ behavior: 'smooth' });
    });

    // 3. Filtering by Category
    categorySelect.addEventListener('change', (e) => {
        const category = e.target.value;
        if (category) {
            const filterUrl = `${API_BASE_URL}filter.php?c=${category}`;
            fetchMeals(filterUrl, `Meals in Category: ${category}`);
            mealResultsContainer.scrollIntoView({ behavior: 'smooth' });
            areaSelect.value = ""; // Reset other filter
            mealInput.value = "";
        }
    });

    // 4. Filtering by Area
    areaSelect.addEventListener('change', (e) => {
        const area = e.target.value;
        if (area) {
            const filterUrl = `${API_BASE_URL}filter.php?a=${area}`;
            fetchMeals(filterUrl, `Meals from Area: ${area}`);
            mealResultsContainer.scrollIntoView({ behavior: 'smooth' });
            categorySelect.value = ""; // Reset other filter
            mealInput.value = "";
        }
    });

    // --- Initialization: Load Dropdowns (Feature 6) ---
    async function loadLists(type) {
        let endpoint = (type === 'category') ? 'c=list' : 'a=list';
        let selectElement = (type === 'category') ? categorySelect : areaSelect;

        try {
            const response = await fetch(`${API_BASE_URL}list.php?${endpoint}`);
            const data = await response.json();

            console.log(`API data for ${type}:`, data);

            if (data.meals) {
                data.meals.forEach(item => {
                    const option = document.createElement('option');
                    const value = item.strCategory || item.strArea;
                    option.value = value;
                    option.textContent = value;
                    selectElement.appendChild(option);
                });
            }
        } catch (error) {
            console.error(`Error loading ${type} list:`, error);
        }
    }

    loadLists('category');
    loadLists('area');

    loadRandomMeals();
});