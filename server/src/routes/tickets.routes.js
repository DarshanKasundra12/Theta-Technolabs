import { Router } from 'express';
import {
  createTicket,
  getTickets,
  getTicketById,
  updateTicketStatus,
  getTicketStats
} from '../controllers/tickets.controller.js';

const router = Router();

// 1. Summary/stats route (defined first to prevent conflicts with getById)
router.get('/summary/stats', getTicketStats);

// 2. Base operations
router.get('/', getTickets);
router.post('/', createTicket);

// 3. Resource ID operations
router.get('/:id', getTicketById);
router.patch('/:id/status', updateTicketStatus);

export default router;
