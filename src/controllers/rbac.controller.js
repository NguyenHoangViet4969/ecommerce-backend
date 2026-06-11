'use strict';

import { SuccessResponse } from "../core/success.response.js";
import { createResource, createRole, roleList, resourceList } from "../services/rbac.service.js";

/**
 * @desc Create new role
 * @param {string} name 
 * @param {*} res 
 * @param {*} next 
 */
const newRole = async (req, res, next) => {
  new SuccessResponse({
    message: 'Create role',
    metadata: await createRole(req.body)
  }).send(res);
}

const newResource = async (req, res, next) => {
  new SuccessResponse({
    message: 'Create resource',
    metadata: await createResource(req.body)
  }).send(res);
}

const listRoles = async (req, res, next) => {
  new SuccessResponse({
    message: 'get list roles',
    metadata: await roleList(req.query)
  }).send(res);
}

const listResources = async (req, res, next) => {
  new SuccessResponse({
    message: 'get list resources',
    metadata: await resourceList(req.query)
  }).send(res);
}

export {
  newRole,
  newResource,
  listRoles,
  listResources
}