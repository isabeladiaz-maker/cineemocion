// Extraer estados de ánimo únicos
const moods = [...new Set(peliculas.map(pelicula => pelicula.estado_animo))];

// Favoritos en LocalStorage
let favoritos = JSON.parse(localStorage.getItem('cineEmocionFavoritos')) || [];

// Elementos del DOM
const moodButtonsContainer = document.getElementById('moodButtons');
const surpriseBtn = document.getElementById('surpriseBtn');
const resultsContainer = document.getElementById('resultsContainer');
const moviesGrid = document.getElementById('moviesGrid');
const loader = document.getElementById('loader');
const resultTitle = document.getElementById('resultTitle');
const noResults = document.getElementById('noResults');

// Elementos de Filtro y Búsqueda
const searchInput = document.getElementById('searchInput');
const yearFilter = document.getElementById('yearFilter');
const favoritesBtn = document.getElementById('favoritesBtn');

// Elementos del Modal
const trailerModal = document.getElementById('trailerModal');
const trailerIframe = document.getElementById('trailerIframe');
const closeModal = document.getElementById('closeModal');

// Estado Actual de Filtros
let currentMood = null;
let showingFavoritesOnly = false;

// Inicializar la aplicación
function init() {
    renderMoodButtons();
    
    // Listeners principales
    surpriseBtn.addEventListener('click', handleSurpriseMe);
    searchInput.addEventListener('input', applyFilters);
    yearFilter.addEventListener('change', applyFilters);
    favoritesBtn.addEventListener('click', toggleFavoritesView);
    
    // Listeners del Modal
    closeModal.addEventListener('click', closeTrailerModal);
    trailerModal.addEventListener('click', (e) => {
        if (e.target === trailerModal) closeTrailerModal(); // Cerrar al tocar el fondo oscuro
    });
}

// Renderizar Botones de Estado de Ánimo
function renderMoodButtons() {
    moods.forEach(mood => {
        const btn = document.createElement('button');
        btn.className = 'mood-btn';
        btn.textContent = mood;
        btn.addEventListener('click', () => handleMoodSelect(mood, btn));
        moodButtonsContainer.appendChild(btn);
    });
}

// Manejar Selección de Estado de Ánimo
function handleMoodSelect(selectedMood, clickedBtn) {
    // Si ya está activo, lo desactivamos
    if (currentMood === selectedMood) {
        currentMood = null;
        clickedBtn.classList.remove('active');
        resultTitle.textContent = `Todas las películas`;
    } else {
        currentMood = selectedMood;
        document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('active'));
        clickedBtn.classList.add('active');
        resultTitle.textContent = `Películas para: ${selectedMood}`;
    }
    
    // Desactivamos modo sorpresa o solo favoritos al seleccionar un mood
    showingFavoritesOnly = false;
    favoritesBtn.classList.remove('active');
    
    applyFiltersWithLoading();
}

// Manejar Botón ¡Sorpréndeme!
function handleSurpriseMe() {
    resetFilters();
    
    // Seleccionar una película al azar
    const randomIndex = Math.floor(Math.random() * peliculas.length);
    const randomMovie = peliculas[randomIndex];
    
    resultTitle.textContent = `¡Selección Sorpresa!`;
    showMoviesWithLoading([randomMovie]);
}

// Cambiar Vista de Favoritos
function toggleFavoritesView() {
    showingFavoritesOnly = !showingFavoritesOnly;
    
    if (showingFavoritesOnly) {
        resetFilters(); // Limpiamos otros filtros visualmente
        favoritesBtn.classList.add('active');
        showingFavoritesOnly = true; // Restaurar después del reset
        resultTitle.textContent = `Tus Películas Favoritas`;
    } else {
        favoritesBtn.classList.remove('active');
        resultTitle.textContent = `Todas las películas`;
    }
    
    applyFiltersWithLoading();
}

// Reiniciar Todos los Filtros Visuales
function resetFilters() {
    currentMood = null;
    showingFavoritesOnly = false;
    searchInput.value = '';
    yearFilter.value = 'all';
    
    document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('active'));
    favoritesBtn.classList.remove('active');
}

// Aplicar Filtros (Búsqueda + Año + Mood + Favoritos)
function applyFilters() {
    const searchText = searchInput.value.toLowerCase();
    const selectedDecade = yearFilter.value;
    
    const filteredMovies = peliculas.filter(movie => {
        // Filtro de Texto (Título o Género)
        const matchesSearch = movie.titulo.toLowerCase().includes(searchText) || 
                              movie.genero.toLowerCase().includes(searchText);
                              
        // Filtro de Año/Década
        let matchesYear = true;
        if (selectedDecade !== 'all') {
            const startYear = parseInt(selectedDecade);
            const endYear = startYear + 9;
            matchesYear = movie.año >= startYear && movie.año <= endYear;
        }
        
        // Filtro de Estado de Ánimo
        const matchesMood = currentMood ? movie.estado_animo === currentMood : true;
        
        // Filtro de Favoritos
        const matchesFavorites = showingFavoritesOnly ? favoritos.includes(movie.id) : true;
        
        return matchesSearch && matchesYear && matchesMood && matchesFavorites;
    });

    renderMovies(filteredMovies);
}

// Mostrar con animación de Carga (para interacciones principales)
function applyFiltersWithLoading() {
    moviesGrid.innerHTML = '';
    moviesGrid.classList.add('hidden');
    resultTitle.classList.add('hidden');
    noResults.classList.add('hidden');
    loader.classList.remove('hidden');

    setTimeout(() => {
        loader.classList.add('hidden');
        applyFilters();
        resultTitle.classList.remove('hidden');
    }, 800); // 0.8s de "carga"
}

// Mostrar películas directamente (para el botón sorpresa que no usa applyFilters completo)
function showMoviesWithLoading(moviesData) {
    moviesGrid.innerHTML = '';
    moviesGrid.classList.add('hidden');
    resultTitle.classList.add('hidden');
    noResults.classList.add('hidden');
    loader.classList.remove('hidden');

    setTimeout(() => {
        loader.classList.add('hidden');
        renderMovies(moviesData);
        resultTitle.classList.remove('hidden');
    }, 1200);
}

// Renderizar Películas en el Grid
function renderMovies(movies) {
    moviesGrid.innerHTML = '';
    moviesGrid.classList.remove('hidden');
    
    if (movies.length === 0) {
        noResults.classList.remove('hidden');
        return;
    }
    
    noResults.classList.add('hidden');
    
    movies.forEach((movie, index) => {
        const isFav = favoritos.includes(movie.id);
        
        const card = document.createElement('div');
        card.className = 'movie-card';
        card.style.animationDelay = `${index * 0.1}s`;
        
        card.innerHTML = `
            <div class="movie-image-container">
                <img src="${movie.imagen}" alt="${movie.titulo}" class="movie-image">
                <button class="fav-btn ${isFav ? 'is-fav' : ''}" onclick="toggleFavorite(${movie.id}, this)">
                    ${isFav ? '❤️' : '🤍'}
                </button>
            </div>
            <div class="movie-content">
                <div class="movie-header">
                    <h4 class="movie-title">${movie.titulo}</h4>
                    <span class="movie-rating">★ ${movie.calificacion}</span>
                </div>
                <span class="movie-genre">${movie.genero}</span>
                <p class="movie-synopsis">${movie.sinopsis}</p>
                
                <div class="movie-footer">
                    <span class="movie-year">${movie.año}</span>
                    <span class="movie-mood-badge">${movie.estado_animo}</span>
                </div>
                
                <button class="trailer-btn" onclick="openTrailerModal('${movie.trailer}')">
                    ▶ Ver Tráiler
                </button>
            </div>
        `;
        
        moviesGrid.appendChild(card);
    });
}

// Alternar Favorito
window.toggleFavorite = function(movieId, btnElement) {
    const index = favoritos.indexOf(movieId);
    
    if (index === -1) {
        // Añadir a favoritos
        favoritos.push(movieId);
        btnElement.classList.add('is-fav');
        btnElement.textContent = '❤️';
    } else {
        // Quitar de favoritos
        favoritos.splice(index, 1);
        btnElement.classList.remove('is-fav');
        btnElement.textContent = '🤍';
        
        // Si estamos en la vista de solo favoritos, remover la tarjeta al instante
        if (showingFavoritesOnly) {
            applyFilters();
        }
    }
    
    // Guardar en LocalStorage
    localStorage.setItem('cineEmocionFavoritos', JSON.stringify(favoritos));
}

// Abrir Modal de Tráiler
window.openTrailerModal = function(trailerUrl) {
    // Usar youtube-nocookie y agregar parámetros para evitar bloqueos al abrir el archivo localmente
    let safeUrl = trailerUrl.replace('youtube.com', 'youtube-nocookie.com');
    safeUrl += "?autoplay=1&rel=0&modestbranding=1";

    trailerIframe.src = safeUrl;
    trailerModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Evitar scroll de fondo
}

// Cerrar Modal de Tráiler
function closeTrailerModal() {
    trailerModal.classList.add('hidden');
    trailerIframe.src = ''; // Detener el video
    document.body.style.overflow = 'auto'; // Restaurar scroll
}

// Iniciar aplicación al cargar el DOM
document.addEventListener('DOMContentLoaded', init);
