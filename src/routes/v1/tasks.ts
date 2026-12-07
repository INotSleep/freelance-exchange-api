import { Router } from 'express';

import { list, show, create, edit, destroy } from 'controllers/tasks';
import { checkJwt } from 'middleware/checkJwt';
import { validatorCreateTask, validatorEditTask } from 'middleware/validation/tasks';

const router = Router();

router.get('/', [checkJwt], list);

router.get('/:id', [checkJwt], show);

router.post('/', [checkJwt, validatorCreateTask], create);

router.patch('/:id', [checkJwt, validatorEditTask], edit);

router.delete('/:id', [checkJwt], destroy);

export default router;
