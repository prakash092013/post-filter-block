<?php
/**
 * Server-side rendering for the post-filter-block block.
 *
 * The following variables are exposed to the file:
 *     $attributes (array): The block attributes.
 *     $content (string): The block default content.
 *     $block (WP_Block): The block instance.
 *
 * @see https://github.com/WordPress/gutenberg/blob/trunk/docs/reference-guides/block-api/block-metadata.md#render
 *
 * @package post-filter-block
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Get block attributes.
$posts_to_show = isset( $attributes['postsToShow'] ) ? absint( $attributes['postsToShow'] ) : 5;
$meta_key      = isset( $attributes['metaKey'] ) ? esc_attr( $attributes['metaKey'] ) : 'difficulty_level';
$meta_value    = isset( $attributes['metaValue'] ) ? esc_attr( $attributes['metaValue'] ) : '';

// Ensure minimum value.
$posts_to_show = max( 1, min( 20, $posts_to_show ) );

// Generate unique ID for this block instance.
$block_id = 'pfb-' . wp_unique_id();

// Get block wrapper attributes.
$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => 'pfb-post-filter-block',
		'id'    => $block_id,
	)
);

?>
<div 
	<?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	data-posts-to-show="<?php echo esc_attr( $posts_to_show ); ?>"
	data-meta-key="<?php echo esc_attr( $meta_key ); ?>"
	data-meta-value="<?php echo esc_attr( $meta_value ); ?>"
>
	<div class="pfb-filter-wrapper">
		<select class="pfb-filter-select" aria-label="<?php esc_attr_e( 'Filter posts by difficulty level', 'post-filter-block' ); ?>">
			<option value=""><?php esc_html_e( 'All', 'post-filter-block' ); ?></option>
		</select>
		<div class="pfb-total-records">
			<span class="pfb-count-text"><?php esc_html_e( 'Total records:', 'post-filter-block' ); ?></span>
			<span class="pfb-count-number">0</span>	
		</div>
	</div>
	<div class="pfb-results" role="region" aria-live="polite" aria-label="<?php esc_attr_e( 'Filtered posts results', 'post-filter-block' ); ?>">
		<p class="pfb-loading"><?php esc_html_e( 'Loading...', 'post-filter-block' ); ?></p>
	</div>
</div>
