# Post Filter Block

**Contributors:** prakashrao  
**Tags:** block, posts, filter, gutenberg, custom-fields  
**Tested up to:** 6.7  
**Requires at least:** 6.1  
**Requires PHP:** 7.4  
**Stable tag:** 0.1.0  
**License:** GPL-2.0-or-later  
**License URI:** https://www.gnu.org/licenses/gpl-2.0.html

A Gutenberg block that displays a filtered list of posts based on custom field values with dynamic filtering.

## Description

Post Filter Block is a custom Gutenberg block that allows you to display a list of posts with a dropdown filter based on custom field values.

**Features:**

* Display posts with title, excerpt, and custom field values
* Dynamic dropdown filter (no page reload required)
* Works in both Gutenberg editor and frontend
* Configurable number of posts to display (1-20)
* Color-coded difficulty level badges
* Real-time record count display
* Server-side filtering for optimal performance
* Fully accessible and responsive

**Custom Field Support:**

The block uses the `difficulty_level` custom field by default. You can set this field for any post using the "Difficulty Level" panel in the Post editor sidebar.

**Filter Options:**

* All - Shows all published posts
* Beginner - Shows posts with Beginner difficulty
* Intermediate - Shows posts with Intermediate difficulty
* Advanced - Shows posts with Advanced difficulty

## Installation

1. Upload the plugin files to the `/wp-content/plugins/post-filter-block` directory, or install the plugin through the WordPress plugins screen directly.
2. Activate the plugin through the 'Plugins' screen in WordPress.
3. Run `npm install` in the plugin directory to install dependencies.
4. Run `npm run build` to compile the block assets.
5. Insert the "Post Filter Block" in any post or page using the block inserter.

## Frequently Asked Questions

### How do I set the difficulty level for a post?

When editing a Post, you'll see a "Difficulty Level" panel in the document sidebar. Select the appropriate difficulty level from the dropdown and save the post.

### Can I change the number of posts displayed?

Yes! Click on the block in the editor, and in the sidebar settings panel, you can adjust the "Number of posts" slider (1-20).

### Does the filter work on the frontend?

Yes! The filter works seamlessly on both the editor preview and the frontend. Visitors can filter posts without page reload.

### What if I don't have any posts with difficulty levels set?

The block will still work and show all posts when "All" is selected. The filter dropdown will only show difficulty levels that exist in your published posts.

## Changelog

### 0.1.0
* Initial release
* Custom Gutenberg block with post filtering
* Dynamic dropdown filter based on custom field
* Server-side filtering via REST API
* Editor and frontend support
* Difficulty level sidebar panel
* Record count display
* Color-coded difficulty badges

