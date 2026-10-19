import { Router } from 'express';

import { list, show, create, edit, destroy } from 'controllers/tasks';
import { checkJwt } from 'middleware/checkJwt';
import { validatorCreateTask, validatorEditTask } from 'middleware/validation/tasks';

const router = Router();

router.get('/', list);

router.get('/:id', show);

router.post('/', [checkJwt, validatorCreateTask], create);

router.patch('/:id', [checkJwt, validatorEditTask], edit);

router.delete('/:id', [checkJwt], destroy);

export default router;
