import mongoose from "mongoose";
import { Ticket } from "../models/ticketSchema.js";

/**
 * Validation Enums & Constraints
 */
export const ALLOWED_CATEGORIES = [
  "technical",
  "payment",
  "account",
  "general",
];
export const ALLOWED_PRIORITIES = ["low", "medium", "high", "urgent"];
export const ALLOWED_STATUSES = ["open", "in_progress", "resolved"];

/**
 * Validates MongoDB ObjectId string format.
 */
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * Create a new Support Ticket
 * POST /api/tickets
 */
export const createTicket = async (req, res, next) => {
  try {
    const { title, description, category, priority, status } = req.body;

    // 1. Title validation
    if (!title || typeof title !== "string" || title.trim() === "") {
      return res
        .status(400)
        .json({
          error: "Validation Error: Title is required and cannot be empty.",
        });
    }
    // 1.1. Title Length validation
    if (title.trim().length > 50) {
      return res
        .status(400)
        .json({
          error: "Validation Error: Title cannot exceed 50 characters.",
        });
    }

    // 2. Description validation
    if (
      !description ||
      typeof description !== "string" ||
      description.trim() === ""
    ) {
      return res
        .status(400)
        .json({
          error:
            "Validation Error: Description is required and cannot be empty.",
        });
    }

    // 2.1. Description Length validation
    if (description.trim().length > 500) {
      return res
        .status(400)
        .json({
          error: "Validation Error: Description cannot exceed 500 characters.",
        });
    }

    // 3. Category validation
    if (category && !ALLOWED_CATEGORIES.includes(category)) {
      return res.status(400).json({
        error: `Validation Error: Invalid category "${category}". Must be one of: ${ALLOWED_CATEGORIES.join(", ")}`,
      });
    }

    // 4 Priority validation
    if (priority && !ALLOWED_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        error: `Validation Error: Invalid priority "${priority}". Must be one of: ${ALLOWED_PRIORITIES.join(", ")}`,
      });
    }

    // 5. Status validation
    if (status && !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Validation Error: Invalid status "${status}". Must be one of: ${ALLOWED_STATUSES.join(", ")}`,
      });
    }

    // 4. Create and persist ticket instance
    const newTicket = new Ticket({
      title: title.trim(),
      description: description.trim(),
      category: category || "general",
      priority: priority || "medium",
      status: status || "open",
    });

    const savedTicket = await newTicket.save();

    return res.status(201).json({
      success: true,
      message: "Ticket created successfully.",
      data: savedTicket,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: error.message });
    }
    next(error);
  }
};

/**
 * Fetch tickets list with optional filtering and keyword search
 * GET /api/tickets
 */
export const getTickets = async (req, res, next) => {
  try {
    const { status, category, priority, search } = req.query;
    const filterQuery = {};

    // 1. Status Filter with validation & 'all' handling
    if (status && typeof status === "string" && status.trim() !== "" && status.trim() !== "all") {
      const normalizedStatus = status.trim().toLowerCase();
      if (!ALLOWED_STATUSES.includes(normalizedStatus)) {
        return res.status(400).json({
          error: `Validation Error: Invalid status filter "${status}". Must be one of: ${ALLOWED_STATUSES.join(", ")}`,
        });
      }
      filterQuery.status = normalizedStatus;
    }

    // 2. Category Filter with validation & 'all' handling
    if (category && typeof category === "string" && category.trim() !== "" && category.trim() !== "all") {
      const normalizedCategory = category.trim().toLowerCase();
      if (!ALLOWED_CATEGORIES.includes(normalizedCategory)) {
        return res.status(400).json({
          error: `Validation Error: Invalid category filter "${category}". Must be one of: ${ALLOWED_CATEGORIES.join(", ")}`,
        });
      }
      filterQuery.category = normalizedCategory;
    }

    // 3. Priority Filter with validation & 'all' handling
    if (priority && typeof priority === "string" && priority.trim() !== "" && priority.trim() !== "all") {
      const normalizedPriority = priority.trim().toLowerCase();
      if (!ALLOWED_PRIORITIES.includes(normalizedPriority)) {
        return res.status(400).json({
          error: `Validation Error: Invalid priority filter "${priority}". Must be one of: ${ALLOWED_PRIORITIES.join(", ")}`,
        });
      }
      filterQuery.priority = normalizedPriority;
    }

    // 4. Keyword search across title and description fields
    if (search && typeof search === "string" && search.trim() !== "") {
      filterQuery.$or = [
        { title: { $regex: search.trim(), $options: "i" } },
        { description: { $regex: search.trim(), $options: "i" } },
      ];
    }

    // 5. Pagination parameters (defaults: page 1, limit 10)
    const pageNum = parseInt(req.query.page, 10);
    const limitNum = parseInt(req.query.limit, 10);

    const page = !isNaN(pageNum) && pageNum > 0 ? pageNum : 1;
    const limit = !isNaN(limitNum) && limitNum > 0 ? Math.min(100, limitNum) : 10;
    const skip = (page - 1) * limit;

    // 6. Query execution with parallel count
    const [total, tickets] = await Promise.all([
      Ticket.countDocuments(filterQuery),
      Ticket.find(filterQuery)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return res.json({
      success: true,
      count: tickets.length,
      total,
      page,
      totalPages,
      limit,
      data: tickets,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Fetch detailed view of a single ticket by ID
 * GET /api/tickets/:id
 */
export const getTicketById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate ID format
    if (!isValidObjectId(id)) {
      return res
        .status(400)
        .json({ error: "Bad Request: Invalid ticket ID format." });
    }

    const ticket = await Ticket.findById(id);
    // Check if ticket exists
    if (!ticket) {
      return res
        .status(404)
        .json({ error: `Not Found: Ticket with ID "${id}" was not found.` });
    }

    return res.json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update status of an existing ticket
 * PATCH /api/tickets/:id/status
 */
export const updateTicketStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // 1. Validate ID format
    if (!isValidObjectId(id)) {
      return res
        .status(400)
        .json({ error: "Bad Request: Invalid ticket ID format." });
    }

    // 2. Validate status parameter
    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Validation Error: A valid status is required. Must be one of: ${ALLOWED_STATUSES.join(", ")}`,
      });
    }

    // 3. Update database record
    const updatedTicket = await Ticket.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true },
    );

    if (!updatedTicket) {
      return res
        .status(404)
        .json({ error: `Not Found: Ticket with ID "${id}" was not found.` });
    }

    return res.json({
      success: true,
      message: "Ticket status updated successfully.",
      data: updatedTicket,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get ticket metrics and counts by status
 * GET /api/tickets/summary/stats
 */
export const getTicketStats = async (req, res, next) => {
  try {
    const [total, open, in_progress, resolved] = await Promise.all([
      Ticket.countDocuments({}),
      Ticket.countDocuments({ status: "open" }),
      Ticket.countDocuments({ status: "in_progress" }),
      Ticket.countDocuments({ status: "resolved" }),
    ]);

    return res.json({
      success: true,
      data: {
        total,
        open,
        in_progress,
        resolved,
      },
    });
  } catch (error) {
    next(error);
  }
};
