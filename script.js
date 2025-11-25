document.addEventListener('DOMContentLoaded', () => {
    const searchBar = document.getElementById('search-bar');
    const searchButton = document.getElementById('search-button');
    const resultsContainer = document.getElementById('results-container');
    const modal = document.getElementById('summary-modal');
    const closeButton = document.getElementsByClassName('close-button')[0];
    const summaryText = document.getElementById('summary-text');

    const performSearch = async () => {
        const query = searchBar.value;
        if (query) {
            try {
                const response = await fetch('/search', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query }),
                });
                const results = await response.json();
                displayResults(results);
            } catch (error) {
                console.error('Search failed:', error);
                resultsContainer.innerHTML = '<p>Search failed. Please try again.</p>';
            }
        }
    };

    searchBar.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            performSearch();
        }
    });

    searchButton.addEventListener('click', performSearch);

    function displayResults(results) {
        resultsContainer.innerHTML = '';
        if (results.length === 0) {
            resultsContainer.innerHTML = '<p>No results found.</p>';
            return;
        }

        results.forEach(result => {
            const resultElement = document.createElement('div');
            resultElement.className = 'result-item';

            const titleElement = document.createElement('a');
            titleElement.className = 'result-title';
            titleElement.href = result.url;
            titleElement.textContent = result.title;
            titleElement.target = '_blank';

            const snippetElement = document.createElement('p');
            snippetElement.className = 'result-snippet';
            snippetElement.textContent = result.snippet;

            const summariseButton = document.createElement('button');
            summariseButton.className = 'summarise-button';
            summariseButton.textContent = 'Summarise';
            summariseButton.onclick = () => showSummary(result.url);

            resultElement.appendChild(titleElement);
            resultElement.appendChild(snippetElement);
            resultElement.appendChild(summariseButton);
            resultsContainer.appendChild(resultElement);
        });
    }

    async function showSummary(url) {
        try {
            const response = await fetch('/summarise', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url }),
            });
            const data = await response.json();
            summaryText.textContent = data.summary;
            modal.style.display = 'block';
        } catch (error) {
            console.error('Summarisation failed:', error);
            alert('Failed to summarise.');
        }
    }

    closeButton.onclick = () => {
        modal.style.display = 'none';
    };

    window.onclick = (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    };
});
