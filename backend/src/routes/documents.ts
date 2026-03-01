import { Router } from 'express';
import { createDocument, getDocuments, updateDocument } from '../controllers/documentController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', createDocument);
router.get('/', getDocuments);
router.put('/:id', updateDocument);

export default router;
