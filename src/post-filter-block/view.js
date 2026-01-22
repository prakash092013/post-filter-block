/**
 * Frontend JavaScript for Post Filter Block.
 *
 * Handles dynamic filtering of posts based on difficulty_level meta field.
 *
 * @package post-filter-block
 */

(function () {
	'use strict';

	/**
	 * Initialize the post filter block functionality.
	 */
	function initPostFilterBlock() {
		const blocks = document.querySelectorAll('.pfb-post-filter-block');

		if (!blocks.length) {
			return;
		}

		blocks.forEach((block) => {
			const select = block.querySelector('.pfb-filter-select');
			const results = block.querySelector('.pfb-results');
			const postsToShow = parseInt(block.dataset.postsToShow, 10) || 5;
			const metaKey = block.dataset.metaKey || 'difficulty_level';
			// Always start with "All" on frontend, ignore saved metaValue
			const initialMetaValue = '';

			if (!select || !results) {
				return;
			}

			let metaValues = [];
			let isLoading = false;

			/**
			 * Fetch unique meta values from REST API.
			 */
			async function fetchMetaValues() {
				try {
					// Get REST API root from wpApiSettings or use default.
					const apiRoot =
						typeof wpApiSettings !== 'undefined' && wpApiSettings.root
							? wpApiSettings.root
							: '/wp-json/';

					const headers = {};
					if (
						typeof wpApiSettings !== 'undefined' &&
						wpApiSettings.nonce
					) {
						headers['X-WP-Nonce'] = wpApiSettings.nonce;
					}

					const response = await fetch(
						`${apiRoot}post-filter-block/v1/meta-values?key=${encodeURIComponent(metaKey)}`,
						{
							headers: headers,
						}
					);

					if (!response.ok) {
						throw new Error('Failed to fetch meta values');
					}

					const data = await response.json();
					return data.values || [];
				} catch (error) {
					// Silently fail - return empty array.
					if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV === 'development') {
						console.error('Error fetching meta values:', error);
					}
					return [];
				}
			}

			/**
			 * Populate dropdown with meta values.
			 */
			function populateDropdown(values) {
				select.innerHTML = '<option value="">All</option>';
				values.forEach((value) => {
					const option = document.createElement('option');
					option.value = value; // Value is already sanitized from API
					option.textContent = value; // textContent automatically escapes
					select.appendChild(option);
				});

				// Set initial value if provided.
				if (initialMetaValue) {
					select.value = initialMetaValue;
				}
			}

			/**
			 * Update the total records count.
			 */
			function updateRecordCount(count) {
				const countElement = block.querySelector('.pfb-count-number');
				if (countElement) {
					countElement.textContent = count;
				}
			}

			/**
			 * Fetch posts from REST API.
			 */
			async function fetchPosts(selectedValue = '') {
				if (isLoading) {
					return;
				}

				isLoading = true;
				results.innerHTML = '<p class="pfb-loading">Loading...</p>';
				updateRecordCount(0); // Reset count while loading

				try {
					// Get REST API root from wpApiSettings or use default.
					const apiRoot =
						typeof wpApiSettings !== 'undefined' && wpApiSettings.root
							? wpApiSettings.root
							: '/wp-json/';

					// Build URL with per_page from block attributes and filter parameter.
					let url = `${apiRoot}post-filter-block/v1/posts?per_page=${postsToShow}&meta_key=${encodeURIComponent(metaKey)}`;

					// Add filter parameter if a value is selected.
					if (selectedValue) {
						url += `&filter=${encodeURIComponent(selectedValue)}`;
					}

					const headers = {};
					if (
						typeof wpApiSettings !== 'undefined' &&
						wpApiSettings.nonce
					) {
						headers['X-WP-Nonce'] = wpApiSettings.nonce;
					}

					const response = await fetch(url, {
						headers: headers,
					});

					if (!response.ok) {
						throw new Error('Failed to fetch posts');
					}

					const data = await response.json();
					const posts = data.posts || [];

					renderPosts(posts);
				} catch (error) {
					// Show user-friendly error message.
					results.innerHTML =
						'<p class="pfb-error">Error loading posts. Please try again.</p>';
					updateRecordCount(0);
					if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV === 'development') {
						console.error('Error fetching posts:', error);
					}
				} finally {
					isLoading = false;
				}
			}

			/**
			 * Render posts in the results container.
			 */
			function renderPosts(posts) {
				// Update record count.
				const postCount = posts ? posts.length : 0;
				updateRecordCount(postCount);

				if (!posts || posts.length === 0) {
					results.innerHTML =
						'<p class="pfb-no-posts">No posts found.</p>';
					return;
				}

				const postsHTML = posts
					.map((post) => {
						const difficultyLevel =
							post.meta && post.meta[metaKey]
								? post.meta[metaKey]
								: '';
						const excerpt = post.excerpt?.rendered || '';
						const title = post.title?.rendered || 'Untitled';
						const link = post.link || '#';

						// Convert difficulty level to lowercase for CSS class.
						const difficultyClass = difficultyLevel
							? difficultyLevel.toLowerCase().replace(/\s+/g, '-')
							: '';

						return `
							<article class="pfb-post-item">
								<h3 class="pfb-post-title">
									<a href="${escapeHtml(link)}">${escapeHtml(title)}</a>
								</h3>
								${difficultyLevel ? `<div class="pfb-post-meta"><span class="pfb-difficulty-status ${difficultyClass}">${escapeHtml(difficultyLevel)}</span></div>` : ''}
								${excerpt ? `<div class="pfb-post-excerpt">${excerpt}</div>` : ''}
							</article>
						`;
					})
					.join('');

				results.innerHTML = `<div class="pfb-posts-list">${postsHTML}</div>`;
			}

			/**
			 * Escape HTML to prevent XSS.
			 */
			function escapeHtml(text) {
				const div = document.createElement('div');
				div.textContent = text;
				return div.innerHTML;
			}

			/**
			 * Initialize the block.
			 */
			async function init() {
				// Fetch and populate meta values.
				metaValues = await fetchMetaValues();
				populateDropdown(metaValues);

				// Fetch initial posts.
				await fetchPosts(select.value);

				// Handle dropdown change.
				select.addEventListener('change', (e) => {
					fetchPosts(e.target.value);
				});
			}

			// Initialize when DOM is ready.
			if (document.readyState === 'loading') {
				document.addEventListener('DOMContentLoaded', init);
			} else {
				init();
			}
		});
	}

	// Initialize on page load.
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initPostFilterBlock);
	} else {
		initPostFilterBlock();
	}
})();
