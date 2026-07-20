/**
 * Ticket Routes
 * Base route: /api/tickets
 */

import { Router } from 'express';
import {
  createTicket,
  getTickets,
  getTicketById,
  updateTicketStatus,
  getTicketStats
} from '../controllers/ticketsController.js';

const router = Router();


/**
 * GET /api/tickets/summary/stats
 * Retrieves aggregated counts for total, open, in-progress, and resolved tickets.
 */
router.get('/summary/stats', getTicketStats);


/**
 * GET /api/tickets
 * Retrieves a list of support tickets with optional filtering and keyword search.
 */
router.get('/', getTickets);

/**
 * POST /api/tickets
 * Submits a new support ticket.
 */
router.post('/', createTicket);

/**
 * GET /api/tickets/:id
 * Fetches single ticket details by MongoDB ObjectId.
 */
router.get('/:id', getTicketById);

/**
 * PATCH /api/tickets/:id/status
 * Updates the status of a specific support ticket.
 */
router.patch('/:id/status', updateTicketStatus);

export default router;
