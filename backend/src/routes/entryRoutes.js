import { Router } from 'express';
import * as entryController from '../controllers/entryController.js';
import { protect } from '../middleware/auth.js';
import { validate, isNonEmptyString, isISODate, isOneOf } from '../middleware/validation.js';
import { SESSIONS, OUTCOMES } from '../models/Entry.js';

const router = Router();

router.use(protect); // every route below requires a logged-in user

router.get('/stats', entryController.stats);
router.get('/export.csv', entryController.exportCsv); // must stay above '/:id'

router.get('/', entryController.listEntries);

router.post(
  '/',
  validate([
    ['date', isISODate, 'Valid date required'],
    ['pair', isNonEmptyString, 'Trading pair required'],
    ['session', isOneOf(SESSIONS), 'Invalid session'],
    ['outcome', isOneOf(OUTCOMES), 'Invalid outcome']
  ]),
  entryController.createEntry
);

router.get('/:id', entryController.getEntry);
router.patch('/:id', entryController.updateEntry);
router.delete('/:id', entryController.deleteEntry);

export default router;
