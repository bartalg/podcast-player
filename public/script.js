document.addEventListener('DOMContentLoaded', () => {    /* We wait until DOM is loaded before we do anything else */
    const searchHistory = document.getElementById('searchHistory');
    const searchInput = document.getElementById('searchInput');
    const searchButton = document.getElementById('searchButton');
    const resetButton = document.getElementById('resetButton');
    const loader = document.getElementById('loader');
    const responseContainer = document.getElementById('response');   // getElementById uses the id
    const queueContainer = document.querySelector('.queue');         // querySelector can use a class name. Here, queue has no class ID, so we use querySelector 

    // Reset search history
    function resetHistory() {
        searchHistory.innerText = '';
        const option = document.createElement('option');
        option.value = '';                                  /* This is a value - the entered one */
        option.textContent = 'Select a Previous Search';    /* This is a gray placeholder text */
        searchHistory.appendChild(option);
    }

    // Load search history from local storage
    function loadSearchHistory() {
        const savedSearches =  JSON.parse(localStorage.getItem('searchHistory')) || [];  /* Get saved history or create an empty one - it's a constant because we do not modify it */
        resetHistory();    /* Clear the history select drop-down and add back the default value */
        savedSearches.forEach(searchTerm => {
            const option = document.createElement('option');    /* We create an 'option' HTML element */
            option.value = searchTerm;           /* We populate the 'option' element */
            option.textContent = searchTerm;
            searchHistory.appendChild(option);    /* Add the option HTML element to the 'select' HTML element called searchHistory */ 
        });
    }

    // Save the search history to local storage
    function saveSearchHistory(searchTerm) {
        let savedSearches = JSON.parse(localStorage.getItem('searchHistory')) || [];  /* Get saved history or create an empty one - it's a variable because we modify it by pushing new search term into it */
        if (!savedSearches.includes(searchTerm)) {      /* We prevent local storage from storing duplicates of search terms. This is CASE SENSITIVE, i.e. Almaty and almaty are considered distinct terms, not the same */
            savedSearches.push(searchTerm);                                               /* Push the search term to searchhistory */
            localStorage.setItem('searchHistory', JSON.stringify(savedSearches));         /* Save searchHistory */
        }
    }

    // Event listener for dropdown change - USER SELECTS SOMETHING FROM THE HISTORY DROPDOWN
    searchHistory.addEventListener('change', () => {
        const selectedSearch = searchHistory.value;    /* The value of the select when it is selected, i.e. the selected item (text) */
        if (selectedSearch) {     /* If it contains a value, not empty */
            searchInput.value = selectedSearch;        /* We copy the selected history item to searchInput field */
            searchPodcast();                          /* And we start the searchPodcast function */
        }
    })

    // Event listener for Search button, input
    searchButton.addEventListener('click', searchPodcast);
    searchInput.addEventListener('keypress', (event) => {   /* We pass the event because we need to see what key was pressed */
        if (event.key === 'Enter') {
            searchPodcast();
        }
    });

    // Event listener to reset search input on getting a focus - in case there is a text for an old search - don't have to erase the old search
    searchInput.addEventListener('focus', () => {
        searchInput.value = '';
    });

    // Event listener for reset button ('Clear History' button)
    resetButton.addEventListener('click', () => {
        localStorage.removeItem('searchHistory');      /* Purge the locally cached history */
        resetHistory();                             /* Clear the history select drop-down and add back the default value */
        searchInput.value = '';                      /* We clear the the entered text as well, do not confuse with the gray placeholder text */
    });

    // Load search history when the page loads - first-time run
    loadSearchHistory();

    // Format Date
    function formatDate(timestamp) {
        const date = new Date(timestamp * 1000);
        return date.toDateString();
    }

    // Show loading animation
    function showLoader() {
        loader.style.display = 'flex';
        responseContainer.style.display = 'none';
    }

    // Hide loading animation
    function hideLoader() {
        loader.style.display = 'none';
        responseContainer.style.display = 'flex';
        responseContainer.scrollTo({      /* Go to the top of the list after returning to it */
            top: 0
        });
    }

    // Handle fallback image
    function handleFallbackImage(img) {
        const fallbackImage = './default-podcast.png';
        img.src = fallbackImage;
        return img;
    }

    /* Set up to load podcast / episode images */
    function handleImageLoad(limit) {
        const images = responseContainer.getElementsByTagName('img'); /* This will create an array of images taken from the container */
        let imagesToLoad = Math.min(images.length, limit); /* Whichever number is smaller that amount of images is to be loaded - our default is 25 images */

        if (imagesToLoad === 0) {
            hideLoader();
            return;
        }

        Array.from(images).slice(0, limit).forEach(img => {   /* We replace the failed images (no image, bad connection) with the fallback images*/
            img.onload = img.onerror = () => {   /* We listen for 2 events (onload/onerror) - we decrease count regardless if loaded/failed */
                imagesToLoad--;
                if (img.complete && !img.naturalWidth) {  /* If image complete (downloaded or with error). naturalWidth means failed but done */
                   img = handleFallbackImage(img);
                }
                if (imagesToLoad === 0) {
                    hideLoader();
                    lazyLoadRemainingImages(limit);
                }
            }
        });
    }

    // Lazy load images after initial load
    function lazyLoadRemainingImages(start) {
        const remainingImages = Array.from(responseContainer.getElementsByTagName('img')).slice(start); /* Starting from after 25 */

        const lazyLoadObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {  /* If it is on the screen */
                    let img = entry.target;     /* Then, we want to take the constant image, which is our target */
                    if (img.dataset.src) {
                        img.src = img.dataset.src;   /* We are putting the image back */
                        img.onload = img.onerror = () => {    /* If it loads (onload) or if it doesn't (onerror) then... */
                            if (img.complete && !img.naturalWidth) {  /* If image complete (downloaded or with error). naturalWidth means failed but done */
                            img = handleFallbackImage(img);     // ... then we want a fallback image 
                            }
                            lazyLoadObserver.unobserve(img);    /* We want to unobserve because we either loaded it or failed to load */
                        }
                    } else {    // If there is no data source, we want a fallback image
                        img = handleFallbackImage(img);
                        lazyLoadObserver.unobserve(img);   // And we want to stop observing it too
                    }
                }
            });
        });

        remainingImages.forEach(img => {
            lazyLoadObserver.observe(img);
        });
    }

    // Search Podcasts ---------------------------------------------- */
    async function searchPodcast() {   /* We will run this when we click on Search button or hit Enter */
        const searchTerm = searchInput.value.trim();
        if (searchTerm) {
            saveSearchHistory(searchTerm);     /* We save the search term by calling saveSearchHistory function */
            loadSearchHistory();            /* After we saved the search term - it becomes "history", so we want to load it to the search history - it has to be up-to-date with history */
        } else {
            responseContainer.innerText = 'Please enter a podcast title.';
            return;     /* We do not want to run THE REST of the function if there is no search term */
        }

        showLoader();

        try {
            const response = await fetch(`/api/search?q=${encodeURIComponent(searchTerm)}`);  /* FETCH calls the API for app.get which is in the server.js */
            const data = await response.json();

            responseContainer.textContent = '';    /* We empty the current contents */

            const titles = new Set();      /* a collection without duplicates - множество без повторений */
            
            if (data.feeds && data.feeds.length > 0) {     /* We take podcasts one by one and populate them into separate cards */
                data.feeds.forEach((podcast, index) => {     /* Index is required for us to know how many images we have loaded */
                    if (podcast.episodeCount > 0 && !titles.has(podcast.title)) { /* We go over each podcast and if it's not in the set, we process it - it's new. If the same podcast shows up, we skip it, because we processed it already */
                        titles.add(podcast.title);
                        const card = createCard(podcast);
                        responseContainer.appendChild(card);

                        if (index >= 25) {    /* If we have loaded more than 25 images, we want to start lazy loading */
                            card.querySelector('img').dataset.src = card.querySelector('img').src;   /* We reassign the img source to another location (dataset.src)... */
                            card.querySelector('img').src = '';  /* ... And we empty the img source to prevent it from loading  - part of "lazy loading"  trick */
                        }
                    }
                    handleImageLoad(25);
                });
            } else {
                responseContainer.innerText = 'No Results Found';
            }

        } catch(error) {
            responseContainer.innerText = `Error: ${error.message}`;
        }
    }

    // Create Podcast Card
    function createCard(podcast) {
        const card = document.createElement('div');
        card.className = 'card pointer';     // Pointer CSS class 'pointer' is added also, so that the users knows that a card (podcast) is clickable 
        
        const img = document.createElement('img');
        img.src = podcast.image || './default-podcast.png';
        img.alt = podcast.title;

        const content = document.createElement('div');
        content.className = 'card-content';

        const title = document.createElement('h3');
        title.innerText = podcast.title;

        const description = document.createElement('p');
        description.innerText = podcast.description;

        const episodeCount = document.createElement('p');
        episodeCount.className = 'episode-count';    /* Because this is a new object, it does not have the class name */
        episodeCount.innerText = `Episodes: ${podcast.episodeCount}`;

        const pubDate = document.createElement('p');
        pubDate.className = 'pub-date';
        pubDate.innerText = `Newest Episode: ${podcast.newestItemPubdate ? formatDate(podcast.newestItemPubdate) : 'Not Available'}`;

        content.appendChild(title);
        content.appendChild(description);
        content.appendChild(episodeCount);
        content.appendChild(pubDate);

        card.appendChild(img);
        card.appendChild(content);

        card.addEventListener('click', () => loadEpisodes(podcast.itunesId, podcast.episodeCount)); /* We add event listener for each card (podcast), that's why we put it in this function. Once clicked, we will open that podcast's episodes! */

        return card;
    }

    // Load Episodes  ---------------------------------------------- */
    async function loadEpisodes(feedId, count) {   /* Load Episodes */
        if (!feedId) return;
        
        
        showLoader();

        try {
            const response = await fetch(`/api/episodes?feedId=${encodeURIComponent(feedId)}&max=${count}`);  /* FETCH calls the API for app.get which is in the server.js */
            const data = await response.json();

            responseContainer.textContent = '';    /* We empty the current contents */
            
            if (data.items && data.items.length > 0) {     /* We take a user selected podcasts and load its episodes */
                data.items.forEach((episode, index) => {
                    const card = createEpisodeCard(episode);
                    responseContainer.appendChild(card);

                    if (index >= 25) {    /* If we have loaded more than 25 images, we want to start lazy loading */
                        card.querySelector('img').dataset.src = card.querySelector('img').src;   /* We reassign the img source to another location (dataset.src)... */
                        card.querySelector('img').src = '';  /* ... And we empty the img source to prevent it from loading  - part of "lazy loading"  trick */
                    }
                });
            } else {
                responseContainer.innerText = 'No Results Found';
            }

            handleImageLoad(25);

        } catch(error) {
            responseContainer.innerText = `Error: ${error.message}`;
        }
    }

    // Create Episode Card
    function createEpisodeCard(episode) {
        const card = document.createElement('div');
        card.className = 'card';
        
        const img = document.createElement('img');
        img.src = episode.image || episode.feedImage || './default-podcast.png';  /* There are two images in the JSON object of a feed, we try them one by one */
        img.alt = episode.title;

        const content = document.createElement('div');
        content.className = 'card-content';

        const title = document.createElement('h3');
        title.innerText = episode.title;

        const iconContainer = document.createElement('div');
        iconContainer.className = 'icon-container';

        const playBtnIcon = document.createElement('i');
        playBtnIcon.className = 'fas fa-play-circle mr-10';
        playBtnIcon.title = 'Play Podcast';
        playBtnIcon.addEventListener('click', () => {
            loadPodcast(episode);
        });

        const queueBtnIcon = document.createElement('i');
        queueBtnIcon.className = 'fas fa-list';
        queueBtnIcon.title = 'Add to Queue';
        queueBtnIcon.addEventListener('click', () => {
            addToQueue(episode);
        });

        const description = document.createElement('p');
        description.innerHTML = episode.description;

        const pubDate = document.createElement('p');
        pubDate.className = 'pub-date-alt';
        pubDate.innerText = `Published: ${episode.datePublished ? formatDate(episode.datePublished) : 'Not Available'}`;

        iconContainer.appendChild(playBtnIcon);
        iconContainer.appendChild(queueBtnIcon);
        iconContainer.appendChild(pubDate);

        content.appendChild(title);
        content.appendChild(iconContainer);
        content.appendChild(description);

        card.appendChild(img);
        card.appendChild(content);

        return card;
    }

    // Set Queue Array
    let queueItems = [];

    // Add item to queue
    function addToQueue(episode) {
        const card = document.createElement('div');
        card.className = 'queue-item';
    
        const img = document.createElement('img');
        img.src = episode.image || episode.feedImage || './default-podcast.png';  /* There are two images in the JSON object of a feed, we try them one by one */
        img.alt = episode.title;

        const content = document.createElement('div');
        content.className = 'queue-content';

        const title = document.createElement('h3');
        title.innerText = episode.title;

        const iconContainer = document.createElement('div');
        iconContainer.className = 'icon-container';

        const playBtnIcon = document.createElement('i');
        playBtnIcon.className = 'fas fa-play-circle mb-10';
        playBtnIcon.title = 'Play Podcast';
        playBtnIcon.addEventListener('click', () => {
            loadPodcast(episode);
        });

        const removeBtnIcon = document.createElement('i');
        removeBtnIcon.className = 'fas fa-trash-alt';
        removeBtnIcon.title = 'Remove from Queue';
        removeBtnIcon.addEventListener('click', () => {
            deleteFromQueue(episode);
        });

        iconContainer.appendChild(playBtnIcon);
        iconContainer.appendChild(removeBtnIcon);

        content.appendChild(title);
        content.appendChild(iconContainer);

        card.appendChild(img);
        card.appendChild(content);

        queueContainer.appendChild(card);
        saveQueue(episode);
    }

    // Delete item from queue
    function deleteFromQueue(episode) {
        queueItems = queueItems.filter(item => item.title != episode.title); /* We only want to leave items that do not match the episode (to be deleted) */
        localStorage.setItem('queue', JSON.stringify(queueItems));

        const queueElements = document.querySelectorAll('.queue-item');  /* Select all the query items by the class name */
        queueElements.forEach(item => {
            const title = item.querySelector('h3').innerText;
            if (title === episode.title) item.remove();
        });

    }

    // Save items to queue
    function saveQueue(episode) {
        queueItems.push(episode);
        localStorage.setItem('queue', JSON.stringify(queueItems));  /* We can only use JSON strings in the local storage, we cannot store objects in local storage. That is why we always use JSON.stringify and JSON.parse to return them. */

    }

    // Load saved queue
    function loadQueue() {
        const savedQueue = JSON.parse(localStorage.getItem('queue'));
        if (savedQueue) {
            savedQueue.forEach(episode => addToQueue(episode));
        }
    }
    
    // Navigation --------------------------------------------------- */
    const searchLink = document.getElementById('searchLink');
    const listenLink = document.getElementById('listenLink');
    const searchContainer = document.querySelector('.search-container');
    const mainContainer = document.querySelector('.main-container');
    const playerContainer = document.querySelector('.player-container');

    searchLink.addEventListener('click', navigateToSearch);
    listenLink.addEventListener('click', navigateToPlayer);

    /* Instead of one page on desktop, the mobile view will have two pages */
    /* One page is Search (Player/Queue are hidden) */
    /* Another page is Player (Search/Main are hidden) */
    /* These two functions hide one or the other */

    function navigateToSearch() {
        searchContainer.style.display = 'flex';
        mainContainer.style.display = 'flex';
        playerContainer.style.display = 'none';
        queueContainer.style.display = 'none';
        searchLink.classList.add('selected');
        listenLink.classList.remove('selected');
    }

    function navigateToPlayer() {
        searchContainer.style.display = 'none';
        mainContainer.style.display = 'none';
        playerContainer.style.display = 'flex';
        queueContainer.style.display = 'flex';
        searchLink.classList.remove('selected');
        listenLink.classList.add('selected');
    }

    /* Player ------------------------------------------------------- */
    const image = document.getElementById('image');
    const title = document.getElementById('title');
    const datePublished = document.getElementById('datePublished');
    const player = document.getElementById('player');
    const currentTimeEl = document.getElementById('current-time');
    const durationEl = document.getElementById('duration');
    const progress = document.getElementById('progress');
    const progressContainer = document.getElementById('progress-container');
    const prevBtn = document.getElementById('prev');
    const playBtn = document.getElementById('play');
    const nextBtn = document.getElementById('next');

    // Check if Playing
    let isPlaying = false;

    // Play
    function playPodcast() {
        isPlaying = true;
        playBtn.classList.replace('fa-play', 'fa-pause');
        playBtn.setAttribute('title', 'Pause');
        player.play();
    }

    // Pause
    function pausePodcast() {
        isPlaying = false;
        playBtn.classList.replace('fa-pause', 'fa-play');
        playBtn.setAttribute('title', 'Play');
        player.pause();
    }

    // Play or Pause Event Listener
    playBtn.addEventListener('click', () => (isPlaying ? pausePodcast() : playPodcast()));

    // Update Podcast container
    function loadPodcast(episode) {
        currentTimeEl.style.display = 'none';   // We hide the current time element (the leftmost player timer element)
        durationEl.style.display = 'none';   // We hide the duration element (the rightmost player timer element)
        title.textContent = episode.title;
        datePublished.textContent = `${episode.datePublished ? formatDate(episode.datePublished) : 'Not Available'}`;
        player.src = episode.enclosureUrl;   /* 'enclosureUrl' is a link to an MP3-recording files */
        image.src = episode.image || episode.feedImage || './default-podcast.png';

        // Reset player
        player.currentTime = 0;
        progress.classList.add('loading');    // We enable the loading animation
        currentTimeEl.textContent = '0:00';

        player.addEventListener('loadedmetadata', () => {
            const duration = player.duration;
            currentTimeEl.style.display = 'block';   // Once mata data is loaded ('loadedmetadata'), we make current time element visible again
            durationEl.style.display = 'block';  // Once mata data is loaded ('loadedmetadata'), we make the duration element visible again
            formatTime(duration, durationEl);
            progress.classList.remove('loading');
            playPodcast();
        });
    }

    // Fotmat time
    function formatTime(time, elName) {
        // Calculate hours, minutes, seconds
        const hours = Math.floor(time / 3600);    // We calculate hours
        const minutes = Math.floor((time % 3600) / 60);   // We claculate minutes
        let seconds = Math.floor(time % 60);    // let for seconds because we might need to pad our seconds (if less tha 10, we add some padding)
        
        // Format seconds
        if (seconds < 10) seconds = `0${seconds}`;

        // Format minutes
        const formattedMinutes = hours > 0 && minutes < 10 ? `0${minutes}` : minutes;

        // Display time in hours:minutes:seconds or minutes:seconds
        if (time) {
            elName.textContent = hours > 0
                ? `${hours}:${formattedMinutes}:${seconds}`
                : `${minutes}:${seconds}`
        }
    }

    // Update Progress Bar & Time
    function updateProgressBar(e) {
        const { duration, currentTime } = e.srcElement;
        // Update progress bar width
        const progressPercent = (currentTime / duration) * 100;
        progress.style.width = `${progressPercent}%`;
        //Format time
        formatTime(duration, durationEl);
        formatTime(currentTime, currentTimeEl);
    }

    // Skip forward or backwards 15 seconds
    function skipTime(amount) {
        player.currentTime = Math.max(0, Math.min(player.duration, player.currentTime + amount)); /* We do not want to skip before zero and more than the duration of the episode audio, hence we do this */
    }

    // Set Progress Bar
    function setProgressBar(e) {
        const width = this.clientWidth;
        const clickX = e.offsetX;
        const { duration } = player;
        player.currentTime = (clickX / width) * duration;
    }

    // Event Listeners
    player.addEventListener('timeupdate', updateProgressBar);
    progressContainer.addEventListener('click', setProgressBar);
    prevBtn.addEventListener('click', () => skipTime(-15));
    nextBtn.addEventListener('click', () => skipTime(15));

    // Check if screen width is less than 1025px
    function isMobileDevice() {
        return window.innerWidth < 1025;   // Will return a boolean (true/false)
    }

    // Save the player state to local storage every 5 seconds
    setInterval(() => {
        if(isPlaying) {
            const playerState = {
                title: title.textContent,
                datePublished: datePublished.textContent,
                currentTime: player.currentTime,
                duration: player.duration,
                image: image.src,
                src: player.src    // Source for the audio to be saved
            };
            localStorage.setItem('playerState', JSON.stringify(playerState));
        }
    }, 5000);    // Every 5 seconds = 5000 milliseconds

    // Load saved player state from local storage
    function loadPlayerState() {
        const savedState = JSON.parse(localStorage.getItem('playerState'));
        if (savedState) {
            title.textContent = savedState.title;
            datePublished.textContent = savedState.datePublished;
            player.src = savedState.src;
            image.src = savedState.image;
            player.currentTime = savedState.currentTime;
            formatTime(savedState.currentTime, currentTimeEl);    // Pass the formatted time to our currentTimeEl - leftmost timer
            player.duration = savedState.duration;
            formatTime(savedState.duration, durationEl);     // Pass the formatted time to our durationEl - rightmost timer
            progress.style.width = `${(savedState.currentTime / savedState.duration) * 100}%`
            if (isMobileDevice()) navigateToPlayer();   // If the page is refreshed on a mobile device, we go to player page to resume the episode from the saved state
        }
    }

    // On startup
    loadPlayerState();
    loadQueue();

    // Service Worker ----------------------------------------------- */
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
        navigator.serviceWorker.register('service-worker.js')
            .then(registration => {
                console.log('Service Worker registered with scope', registration.scope);
            })
            .catch(error => {
                console.error('Service Worker registration failed:', error);
            });
        });
    }
});
