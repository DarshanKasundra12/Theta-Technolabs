import mongoose from 'mongoose';
import { Ticket } from '../models/Ticket.js';

// Helper to validate ObjectId format
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * Create a new Support Ticket
 * POST /api/tickets
 */
export const createTicket = async (req, res, next) => {
  try {
    const { title, description, category, priority, status } = req.body;

    // 1. Validate required fields
    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Validation Error: Title is required and cannot be empty.' });
    }

    if (title.trim().length > 50) {
      return res.status(400).json({ error: 'Validation Error: Title cannot exceed 50 characters.' });
    }

    if (!description || typeof description !== 'string' || description.trim() === '') {
      return res.status(400).json({ error: 'Validation Error: Description is required and cannot be empty.' });
    }

    // 2. Validate enums (if provided) to ensure clear error responses
    const validCategories = ['technical', 'payment', 'account', 'general'];
    if (category && !validCategories.includes(category)) {
      return res.status(400).json({
        error: `Validation Error: Invalid category "${category}". Must be one of: ${validCategories.join(', ')}`
      });
    }

    const validPriorities = ['low', 'medium', 'high', 'urgent'];
    if (priority && !validPriorities.includes(priority)) {
      return res.status(400).json({
        error: `Validation Error: Invalid priority "${priority}". Must be one of: ${validPriorities.join(', ')}`
      });
    }

    const validStatuses = ['open', 'in_progress', 'resolved'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        error: `Validation Error: Invalid status "${status}". Must be one of: ${validStatuses.join(', ')}`
      });
    }

    // 3. Create and Save Ticket
    const newTicket = new Ticket({
      title: title.trim(),
      description: description.trim(),
      category: category || 'general',
      priority: priority || 'medium',
      status: status || 'open'
    });

    const savedTicket = await newTicket.save();
    return res.status(201).json({
      success: true,
      message: 'Ticket created successfully.',
      data: savedTicket
    });

  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    next(error);
  }
};

/**
 * Get all tickets with optional filtering and search
 * GET /api/tickets
 */
export const getTickets = async (req, res, next) => {
  try {
    const { status, category, priority, search } = req.query;
    const filterQuery = {};

    // Apply strict filtering if filters are valid
    if (status && ['open', 'in_progress', 'resolved'].includes(status)) {
      filterQuery.status = status;
    }

    if (category && ['technical', 'payment', 'account', 'general'].includes(category)) {
      filterQuery.category = category;
    }

    if (priority && ['low', 'medium', 'high', 'urgent'].includes(priority)) {
      filterQuery.priority = priority;
    }

    // Search query matches title or description
    if (search && typeof search === 'string' && search.trim() !== '') {
      filterQuery.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const tickets = await Ticket.find(filterQuery).sort({ updatedAt: -1 });
    return res.json({
      success: true,
      count: tickets.length,
      data: tickets
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get detail of a single ticket
 * GET /api/tickets/:id
 */
export const getTicketById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ID format
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Bad Request: Invalid ticket ID format.' });
    }

    const ticket = await Ticket.findById(id);

    // Check if record exists
    if (!ticket) {
      return res.status(404).json({ error: `Not Found: Ticket with ID "${id}" was not found.` });
    }

    return res.json({
      success: true,
      data: ticket
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Update ticket status
 * PATCH /api/tickets/:id/status
 */
export const updateTicketStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // 1. Validate ID
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Bad Request: Invalid ticket ID format.' });
    }

    // 2. Validate status input
    const validStatuses = ['open', 'in_progress', 'resolved'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        error: `Validation Error: A valid status is required. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    // 3. Find and update
    const updatedTicket = await Ticket.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedTicket) {
      return res.status(404).json({ error: `Not Found: Ticket with ID "${id}" was not found.` });
    }

    return res.json({
      success: true,
      message: 'Ticket status updated successfully.',
      data: updatedTicket
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get ticket metrics summary statistics
 * GET /api/tickets/summary/stats
 */
export const getTicketStats = async (req, res, next) => {
  try {
    const [total, open, in_progress, resolved] = await Promise.all([
      Ticket.countDocuments({}),
      Ticket.countDocuments({ status: 'open' }),
      Ticket.countDocuments({ status: 'in_progress' }),
      Ticket.countDocuments({ status: 'resolved' })
    ]);

    return res.json({
      success: true,
      data: {
        total,
        open,
        in_progress,
        resolved
      }
    });

  } catch (error) {
    next(error);
  }
};
