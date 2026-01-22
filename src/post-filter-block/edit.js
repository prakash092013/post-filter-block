/**
 * Retrieves the translation of text.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/packages/packages-i18n/
 */
import { __ } from '@wordpress/i18n';

/**
 * React hook that is used to mark the block wrapper element.
 * It provides all the necessary props like the class name.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/packages/packages-block-editor/#useblockprops
 */
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';

/**
 * WordPress components.
 */
import { RangeControl, PanelBody, SelectControl, Spinner } from '@wordpress/components';

/**
 * WordPress element hooks.
 */
import { useState, useEffect } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';

/**
 * Lets webpack process CSS, SASS or SCSS files referenced in JavaScript files.
 * Those files can contain any CSS code that gets applied to the editor.
 *
 * @see https://www.npmjs.com/package/@wordpress/scripts#using-css
 */
import './editor.scss';

/**
 * The edit function describes the structure of your block in the context of the
 * editor. This represents what the editor will render when the block is used.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/block-api/block-edit-save/#edit
 *
 * @param {Object} props Block props.
 * @return {Element} Element to render.
 */
export default function Edit({ attributes, setAttributes }) {
	const { postsToShow, metaKey } = attributes;
	const [metaValues, setMetaValues] = useState([]);
	const [loadingMetaValues, setLoadingMetaValues] = useState(true);
	// Editor preview starts with "All" - filter selection is only for preview
	const [selectedValue, setSelectedValue] = useState('');

	// Fetch unique meta values on mount.
	useEffect(() => {
		async function fetchMetaValues() {
			setLoadingMetaValues(true);
			try {
				const response = await apiFetch({
					path: `/post-filter-block/v1/meta-values?key=${encodeURIComponent(metaKey)}`,
				});
				setMetaValues(response.values || []);
			} catch (error) {
				// Silently fail - meta values will be empty array.
				if (process.env.NODE_ENV === 'development') {
					console.error('Error fetching meta values:', error);
				}
				setMetaValues([]);
			} finally {
				setLoadingMetaValues(false);
			}
		}
		fetchMetaValues();
	}, [metaKey]);

	// Fetch posts from REST API.
	const [posts, setPosts] = useState([]);
	const [isLoading, setIsLoading] = useState(true);

	// Fetch posts when attributes change.
	useEffect(() => {
		async function fetchPosts() {
			setIsLoading(true);
			try {
				// Build path with per_page from block attributes and filter parameter.
				let path = `/post-filter-block/v1/posts?per_page=${postsToShow}&meta_key=${encodeURIComponent(metaKey)}`;

				// Add filter parameter if a value is selected.
				if (selectedValue) {
					path += `&filter=${encodeURIComponent(selectedValue)}`;
				}

				const response = await apiFetch({ path });
				const fetchedPosts = response.posts || [];

				setPosts(fetchedPosts);
			} catch (error) {
				// Silently fail - posts will be empty array.
				if (process.env.NODE_ENV === 'development') {
					console.error('Error fetching posts:', error);
				}
				setPosts([]);
			} finally {
				setIsLoading(false);
			}
		}
		fetchPosts();
	}, [postsToShow, metaKey, selectedValue]);

	/**
	 * Handle dropdown change.
	 * Note: We don't save metaValue to block attributes to keep frontend default as "All"
	 */
	const handleFilterChange = (value) => {
		setSelectedValue(value);
		// Don't persist filter selection - frontend should always start with "All"
		// setAttributes({ metaValue: value });
	};

	/**
	 * Render post item.
	 */
	const renderPostItem = (post) => {
		const difficultyLevel =
			post.meta && post.meta[metaKey] ? post.meta[metaKey] : '';
		const excerpt = post.excerpt?.rendered || '';
		const title = post.title?.rendered || 'Untitled';
		const link = post.link || '#';

		// Convert difficulty level to lowercase for CSS class.
		const difficultyClass = difficultyLevel
			? difficultyLevel.toLowerCase().replace(/\s+/g, '-')
			: '';

		return (
			<article key={post.id} className="pfb-post-item">
				<h3 className="pfb-post-title">
					<a href={link} target="_blank" rel="noopener noreferrer">
						{title}
					</a>
				</h3>
				{difficultyLevel && (
					<div className="pfb-post-meta">
						<span className={`pfb-difficulty-status ${difficultyClass}`}>
							{difficultyLevel}
						</span>
					</div>
				)}
				{excerpt && (
					<div
						className="pfb-post-excerpt"
						dangerouslySetInnerHTML={{ __html: excerpt }}
					/>
				)}
			</article>
		);
	};

	const blockProps = useBlockProps({
		className: 'pfb-post-filter-block-editor',
	});

	// Build dropdown options.
	const filterOptions = [
		{ label: __('All', 'post-filter-block'), value: '' },
		...metaValues.map((value) => ({
			label: value,
			value: value,
		})),
	];

	return (
		<>
			<InspectorControls>
				<PanelBody title={__('Settings', 'post-filter-block')} initialOpen={true}>
					<RangeControl
						label={__('Number of posts', 'post-filter-block')}
						value={postsToShow}
						onChange={(value) => setAttributes({ postsToShow: value })}
						min={1}
						max={20}
					/>
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<div className="pfb-filter-wrapper">
					<div className="pfb-filter-select-wrapper">
						{loadingMetaValues ? (
							<Spinner />
						) : (
							<SelectControl
								label={__('Filter by Difficulty Level', 'post-filter-block')}
								value={selectedValue}
								options={filterOptions}
								onChange={handleFilterChange}
							/>
						)}
					</div>
					<div className="pfb-total-records">
						<span className="pfb-count-text">
							{__('Total records:', 'post-filter-block')}
						</span>
						<span className="pfb-count-number">{posts.length}</span>
					</div>
				</div>

				<div 
					className="pfb-results" 
					role="region" 
					aria-live="polite" 
					aria-label={__('Filtered posts results', 'post-filter-block')}
				>
					{isLoading ? (
						<p className="pfb-loading">
							<Spinner /> {__('Loading posts...', 'post-filter-block')}
						</p>
					) : !posts || posts.length === 0 ? (
						<p className="pfb-no-posts">
							{__('No posts found.', 'post-filter-block')}
						</p>
					) : (
						<div className="pfb-posts-list">
							{posts.map(renderPostItem)}
						</div>
					)}
				</div>
			</div>
		</>
	);
}
