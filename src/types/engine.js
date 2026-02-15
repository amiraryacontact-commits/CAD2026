/**
 * @typedef {Object} Point
 * @property {number} x
 * @property {number} y
 */

/**
 * @typedef {Object} Opening
 * @property {string} id
 * @property {'DOOR'|'WINDOW'} type
 * @property {number} dist
 * @property {number} width
 * @property {number} height
 * @property {number} altitude
 */

/**
 * @typedef {Object} Wall
 * @property {string} id
 * @property {Point} start
 * @property {Point} end
 * @property {number} thickness
 * @property {number} height
 * @property {Opening[]} openings
 */

export const EngineTypes = {};
