/**
 * Gutenberg sidebar panel for managing difficulty_level post meta.
 *
 * This component adds a "Difficulty Level" panel in the Post editor sidebar
 * that allows users to select and save the difficulty_level meta field.
 *
 * @package post-filter-block
 */

import { registerPlugin } from '@wordpress/plugins';
import { PluginDocumentSettingPanel } from '@wordpress/edit-post';
import { SelectControl } from '@wordpress/components';
import { useSelect, useDispatch } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

/**
 * Difficulty Level options.
 */
const DIFFICULTY_OPTIONS = [
	{ label: __( 'Select...', 'post-filter-block' ), value: '' },
	{ label: __( 'Beginner', 'post-filter-block' ), value: 'Beginner' },
	{ label: __( 'Intermediate', 'post-filter-block' ), value: 'Intermediate' },
	{ label: __( 'Advanced', 'post-filter-block' ), value: 'Advanced' },
];

/**
 * Difficulty Level Panel Component.
 *
 * @return {JSX.Element} The panel component.
 */
function DifficultyLevelPanel() {
	// Get current post meta from the editor store.
	const meta = useSelect(
		(select) => {
			return select('core/editor').getEditedPostAttribute('meta') || {};
		},
		[]
	);

	// Get current post type to ensure we only show on 'post' type.
	const postType = useSelect(
		(select) => {
			return select('core/editor').getCurrentPostType();
		},
		[]
	);

	// Get dispatch function to update post meta.
	const { editPost } = useDispatch('core/editor');

	// Get current difficulty level value.
	const currentValue = meta.difficulty_level || '';

	/**
	 * Handle dropdown change.
	 *
	 * @param {string} newValue The selected value.
	 */
	const handleChange = (newValue) => {
		// Update post meta using the editor store.
		editPost({
			meta: {
				...meta,
				difficulty_level: newValue,
			},
		});
	};

	// Only show panel for 'post' post type.
	if (postType !== 'post') {
		return null;
	}

	return (
		<PluginDocumentSettingPanel
			name="difficulty-level-panel"
			title={__('Difficulty Level', 'post-filter-block')}
			className="difficulty-level-panel"
		>
			<SelectControl
				id="post-filter-block-difficulty-level"
				name="difficulty_level"
				label={__('Select Difficulty Level', 'post-filter-block')}
				value={currentValue}
				options={DIFFICULTY_OPTIONS}
				onChange={handleChange}
				help={__(
					'Choose the difficulty level for this post.',
					'post-filter-block'
				)}
			/>
		</PluginDocumentSettingPanel>
	);
}

/**
 * Register the plugin.
 */
registerPlugin('post-filter-block-difficulty-level', {
	render: DifficultyLevelPanel,
	icon: 'filter',
});

