import { registerBlockType } from '@wordpress/blocks';
import './style.scss';
import Edit from './edit';
import metadata from './block.json';
import './meta-sidebar';

registerBlockType( metadata.name, {
	edit: Edit,
} );
