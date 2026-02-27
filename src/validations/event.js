import Joi from 'joi';

export const createEventSchema = {
  body: Joi.object({
    title: Joi.string().min(3).max(200).required(),
    description: Joi.string().max(5000).optional().allow(''),
    date: Joi.date().iso().greater('now').required(),
    location: Joi.string().min(2).max(200).required(),
  }),
};

export const updateEventSchema = {
  body: Joi.object({
    title: Joi.string().min(3).max(200).optional(),
    description: Joi.string().max(5000).optional().allow(''),
    date: Joi.date().iso().optional(),
    location: Joi.string().min(2).max(200).optional(),
  }),
};

export const eventQuerySchema = {
  query: Joi.object({
    title: Joi.string().optional().allow(''),
    location: Joi.string().optional().allow(''),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(10),
  }),
};
