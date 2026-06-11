'use strict';

import mongoose from 'mongoose';
const { Schema, model, Types } = mongoose;

const DOCUMENT_NAME = 'Resource';
const COLLECTION_NAME = 'Resources';

const modelSchema = new Schema({
    src_name: {type: String, required: true},
    src_slug: {type: String, required: true},
    src_description: {type: String, default: ''}
}, {
    timestamps: true,
    collection: COLLECTION_NAME
});

export default model(DOCUMENT_NAME, modelSchema);