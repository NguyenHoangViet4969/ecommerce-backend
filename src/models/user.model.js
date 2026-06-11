'use strict';

import mongoose from 'mongoose';
const { Schema, model} = mongoose;

const DOCUMENT_NAME = 'User';
const COLLECTION_NAME = 'Users';

const userSchema = new Schema({
    usr_id: {type: Number, required: true},
    usr_slug: {type: String, required: true},
    usr_name: {type: String, required: true},
    usr_email: {type: String, required: true},
    usr_password: {type: String, required: true},
    usr_salt: {type: String, required: true},
    usr_sex: {type: String, default: null},
    usr_phone: {type: String, default: null},
    usr_avatar: {type: String, default: null},
    usr_dob: {type: Date, default: null},
    usr_role: {type: Schema.Types.ObjectId, ref: 'Role'},
    usr_status: {type: String, default: 'pending', enum: ['pending', 'active', 'block']},
}, {
  timestamps: true,
  collection: COLLECTION_NAME
});

export default model(DOCUMENT_NAME, userSchema);