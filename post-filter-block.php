<?php
/**
 * Plugin Name:       Post Filter Block
 * Description:       Gutenberg block to list posts with a dropdown filter using a custom field (difficulty_level).
 * Version:           0.1.0
 * Requires at least: 6.7
 * Requires PHP:      7.4
 * Author:            Prakash Rao
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       post-filter-block
 *
 * @package post-filter-block
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}
/**
 * Registers the block using a `blocks-manifest.php` file, which improves the performance of block type registration.
 * Behind the scenes, it also registers all assets so they can be enqueued
 * through the block editor in the corresponding context.
 *
 * @see https://make.wordpress.org/core/2025/03/13/more-efficient-block-type-registration-in-6-8/
 * @see https://make.wordpress.org/core/2024/10/17/new-block-type-registration-apis-to-improve-performance-in-wordpress-6-7/
 */
function create_block_post_filter_block_block_init() {
	/**
	 * Registers the block(s) metadata from the `blocks-manifest.php` and registers the block type(s)
	 * based on the registered block metadata.
	 * Added in WordPress 6.8 to simplify the block metadata registration process added in WordPress 6.7.
	 *
	 * @see https://make.wordpress.org/core/2025/03/13/more-efficient-block-type-registration-in-6-8/
	 */
	if ( function_exists( 'wp_register_block_types_from_metadata_collection' ) ) {
		wp_register_block_types_from_metadata_collection( __DIR__ . '/build', __DIR__ . '/build/blocks-manifest.php' );
		return;
	}

	/**
	 * Registers the block(s) metadata from the `blocks-manifest.php` file.
	 * Added to WordPress 6.7 to improve the performance of block type registration.
	 *
	 * @see https://make.wordpress.org/core/2024/10/17/new-block-type-registration-apis-to-improve-performance-in-wordpress-6-7/
	 */
	if ( function_exists( 'wp_register_block_metadata_collection' ) ) {
		wp_register_block_metadata_collection( __DIR__ . '/build', __DIR__ . '/build/blocks-manifest.php' );
	}
	/**
	 * Registers the block type(s) in the `blocks-manifest.php` file.
	 *
	 * @see https://developer.wordpress.org/reference/functions/register_block_type/
	 */
	$manifest_data = require __DIR__ . '/build/blocks-manifest.php';
	foreach ( array_keys( $manifest_data ) as $block_type ) {
		register_block_type( __DIR__ . "/build/{$block_type}" );
	}
}
add_action( 'init', 'create_block_post_filter_block_block_init' );

/**
 * Register the post meta field for difficulty_level.
 *
 * @return void
 */
function post_filter_block_register_meta() {
	register_post_meta(
		'post',
		'difficulty_level',
		array(
			'show_in_rest'      => true,
			'single'            => true,
			'type'              => 'string',
			'sanitize_callback' => 'sanitize_text_field',
			'auth_callback'     => function() {
				return current_user_can( 'edit_posts' );
			},
		)
	);
}
add_action( 'init', 'post_filter_block_register_meta' );

/**
 * Register REST API endpoints.
 *
 * @return void
 */
function post_filter_block_register_rest_routes() {
	// Endpoint to fetch unique meta values.
	register_rest_route(
		'post-filter-block/v1',
		'/meta-values',
		array(
			'methods'             => 'GET',
			'callback'            => 'post_filter_block_get_meta_values',
			'permission_callback' => '__return_true', // Public endpoint for frontend.
			'args'                => array(
				'key' => array(
					'required'          => true,
					'type'              => 'string',
					'sanitize_callback' => 'sanitize_text_field',
				),
			),
		)
	);

	// Endpoint to fetch filtered posts.
	register_rest_route(
		'post-filter-block/v1',
		'/posts',
		array(
			'methods'             => 'GET',
			'callback'            => 'post_filter_block_get_posts',
			'permission_callback' => '__return_true', // Public endpoint for frontend.
			'args'                => array(
				'per_page' => array(
					'default'           => 5,
					'sanitize_callback' => 'absint',
					'validate_callback' => function( $param ) {
						return is_numeric( $param ) && $param > 0 && $param <= 100;
					},
				),
				'filter'   => array(
					'default'           => '',
					'sanitize_callback' => 'sanitize_text_field',
				),
				'meta_key' => array(
					'default'           => 'difficulty_level',
					'sanitize_callback' => 'sanitize_text_field',
				),
			),
		)
	);
}
add_action( 'rest_api_init', 'post_filter_block_register_rest_routes' );

/**
 * Get unique meta values for a given meta key from published posts.
 *
 * @param WP_REST_Request $request Request object.
 * @return WP_REST_Response|WP_Error
 */
function post_filter_block_get_meta_values( $request ) {
	$meta_key = $request->get_param( 'key' );

	if ( empty( $meta_key ) ) {
		return new WP_Error(
			'missing_meta_key',
			__( 'Meta key parameter is required.', 'post-filter-block' ),
			array( 'status' => 400 )
		);
	}

	global $wpdb;

	// Get distinct, non-empty meta values from published posts only.
	$meta_values = $wpdb->get_col(
		$wpdb->prepare(
			"SELECT DISTINCT pm.meta_value 
			FROM {$wpdb->postmeta} pm
			INNER JOIN {$wpdb->posts} p ON pm.post_id = p.ID
			WHERE pm.meta_key = %s
			AND p.post_status = 'publish'
			AND p.post_type = 'post'
			AND pm.meta_value != ''
			AND pm.meta_value IS NOT NULL
			ORDER BY pm.meta_value ASC",
			$meta_key
		)
	);

	// Sanitize values.
	$meta_values = array_map( 'sanitize_text_field', $meta_values );

	return new WP_REST_Response(
		array(
			'success' => true,
			'values'  => array_values( $meta_values ),
		),
		200
	);
}

/**
 * Get filtered posts via REST API.
 *
 * @param WP_REST_Request $request Request object.
 * @return WP_REST_Response|WP_Error
 */
function post_filter_block_get_posts( $request ) {
	$per_page = $request->get_param( 'per_page' );
	$filter   = $request->get_param( 'filter' );
	$meta_key = $request->get_param( 'meta_key' );

	// Build query arguments.
	$args = array(
		'post_type'      => 'post',
		'post_status'    => 'publish',
		'posts_per_page' => $per_page,
		'fields'         => 'ids', // Get IDs first for better performance.
	);

	// Add meta query if filter is provided.
	if ( ! empty( $filter ) && ! empty( $meta_key ) ) {
		$args['meta_query'] = array(
			array(
				'key'   => $meta_key,
				'value' => $filter,
				'compare' => '=',
			),
		);
	}

	// Execute query.
	$query = new WP_Query( $args );

	if ( ! $query->have_posts() ) {
		return new WP_REST_Response(
			array(
				'success' => true,
				'posts'   => array(),
				'total'   => 0,
			),
			200
		);
	}

	// Get full post data for the found posts.
	$posts_data = array();
	foreach ( $query->posts as $post_id ) {
		$post = get_post( $post_id );

		if ( ! $post ) {
			continue;
		}

		// Get meta value.
		$meta_value = get_post_meta( $post_id, $meta_key, true );

		$posts_data[] = array(
			'id'      => $post->ID,
			'title'   => array(
				'rendered' => wp_kses_post( get_the_title( $post->ID ) ),
			),
			'excerpt' => array(
				'rendered' => wp_kses_post( get_the_excerpt( $post->ID ) ),
			),
			'link'    => esc_url_raw( get_permalink( $post->ID ) ),
			'meta'    => array(
				$meta_key => sanitize_text_field( $meta_value ),
			),
		);
	}

	return new WP_REST_Response(
		array(
			'success' => true,
			'posts'   => $posts_data,
			'total'   => $query->found_posts,
		),
		200
	);
}

/**
 * Localize script with REST API settings for frontend JavaScript.
 * Uses render_block filter to add inline script when block is rendered.
 *
 * @param string   $block_content The block content.
 * @param array    $block         The full block, including name and attributes.
 * @return string
 */
function post_filter_block_add_api_settings( $block_content, $block ) {
	if ( 'create-block/post-filter-block' !== $block['blockName'] ) {
		return $block_content;
	}

	// Add inline script with API settings.
	$api_settings = wp_json_encode(
		array(
			'root'  => esc_url_raw( rest_url() ),
			'nonce' => wp_create_nonce( 'wp_rest' ),
		)
	);

	$script = sprintf(
		'<script>window.wpApiSettings = window.wpApiSettings || %s;</script>',
		$api_settings
	);

	return $script . $block_content;
}
add_filter( 'render_block', 'post_filter_block_add_api_settings', 10, 2 );
