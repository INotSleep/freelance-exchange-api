import { Router } from 'express';

import { list, show, create, edit, destroy } from 'controllers/taskBids';
import { checkJwt } from 'middleware/checkJwt';
import { validatorCreateTaskBid, validatorEditTaskBid } from 'middleware/validation/taskBids';

const router = Router();

router.get('/', [checkJwt], list);

router.get('/:taskId/:executorProfileLogin', [checkJwt], show);

router.post('/', [checkJwt, validatorCreateTaskBid], create);

router.patch('/:taskId/:executorProfileLogin', [checkJwt, validatorEditTaskBid], edit);

router.delete('/:taskId/:executorProfileLogin', [checkJwt], destroy);

export default router;
