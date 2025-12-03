import Joi from "joi";

// Auth validation schemas
export const registerSchema = Joi.object({
  name: Joi.string().required().trim().min(2).max(50),
  email: Joi.string().email().required().lowercase().trim(),
  password: Joi.string().required().min(6).max(50),
  phone: Joi.string().trim().optional(),
  role: Joi.string().valid("TEAM_LEAD", "TEAM_MEMBER", "EVALUATOR", "ADMIN").required(),
  // Evaluator-specific fields
  address: Joi.when("role", {
    is: "EVALUATOR",
    then: Joi.string().required().trim(),
    otherwise: Joi.string().optional(),
  }),
  qualification: Joi.when("role", {
    is: "EVALUATOR",
    then: Joi.string().required().trim(),
    otherwise: Joi.string().optional(),
  }),
  experience: Joi.when("role", {
    is: "EVALUATOR",
    then: Joi.string().required().trim(),
    otherwise: Joi.string().optional(),
  }),
  // Admin-specific field
  secretKey: Joi.string().optional().allow("", null),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required().lowercase().trim(),
  password: Joi.string().required(),
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required().lowercase().trim(),
});

export const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().required().min(6).max(50),
});

// Team validation schemas
export const createTeamSchema = Joi.object({
  teamName: Joi.string().required().trim().min(2).max(50),
});

export const updateTeamSchema = Joi.object({
  teamName: Joi.string().trim().min(2).max(50).optional(),
  videoLink: Joi.string().uri().trim().optional().allow(""),
  topic: Joi.string().trim().optional().allow(""),
  learningOutcomes: Joi.string().trim().optional().allow(""),
  description: Joi.string().trim().optional().allow(""),
});

export const submitTeamSchema = Joi.object({
  videoLink: Joi.string().uri().required().trim(),
  topic: Joi.string().required().trim().min(5),
  learningOutcomes: Joi.string().required().trim().min(10),
  description: Joi.string().required().trim().min(20),
});

export const inviteMemberSchema = Joi.object({
  email: Joi.string().email().required().lowercase().trim(),
  name: Joi.string().required().trim().min(2),
});

// Evaluation validation schemas
export const createEvaluationSchema = Joi.object({
  score: Joi.number().required().min(0).max(100),
  comments: Joi.string().trim().optional().allow(""),
});

// Chat validation schemas
export const createChatSchema = Joi.object({
  receiver: Joi.string().required(),
  message: Joi.string().required().trim().min(1).max(1000),
});

