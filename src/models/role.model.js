'use strict';

import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const DOCUMENT_NAME = 'Role';
const COLLECTION_NAME = 'Roles';


// const grantList = [
//   { role: 'admin', resource: 'profile', action: 'update:any', attributes: '*' },
//   { role: 'admin', resource: 'balance', action: 'update:any', attributes: '*, !mount' },

//   { role: 'shop', resource: 'profile', action: 'update:own', attributes: '*' },
//   { role: 'shop', resource: 'balance', action: 'update:own', attributes: '*, !mount' },

//   { role: 'user', resource: 'profile', action: 'update:own', attributes: '*' },
//   { role: 'user', resource: 'profile', action: 'read:own', attributes: '*' },
// ];

const modelSchema = new Schema({
    role_name: {type: String, default: 'user', enum: ['user', 'shop', 'admin']},
    role_slug: {type: String, required: true},
    role_status: {type: String, default: 'active', enum: ['pending', 'active', 'block']},
    role_description: {type: String, default: ''},
    role_grants: [
        {
            resource: {type: Schema.Types.ObjectId, ref: 'Resource', required: true},
            actions: [{type: String, required: true}],
            attributes: {type: String, default: '*'}
        }
    ]
}, {
    timestamps: true,
    collection: COLLECTION_NAME
});

export default model(DOCUMENT_NAME, modelSchema);