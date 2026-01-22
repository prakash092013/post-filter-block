<?php
// This file is generated. Do not modify it manually.
return array(
	'post-filter-block' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'create-block/post-filter-block',
		'version' => '0.1.0',
		'title' => 'Post Filter Block',
		'category' => 'widgets',
		'icon' => 'filter',
		'description' => 'Display posts with a dropdown filter based on custom field difficulty_level.',
		'supports' => array(
			'html' => false,
			'align' => true
		),
		'textdomain' => 'post-filter-block',
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php',
		'viewScript' => 'file:./view.js',
		'attributes' => array(
			'postsToShow' => array(
				'type' => 'number',
				'default' => 5
			),
			'metaKey' => array(
				'type' => 'string',
				'default' => 'difficulty_level'
			),
			'metaValue' => array(
				'type' => 'string',
				'default' => ''
			)
		)
	)
);
