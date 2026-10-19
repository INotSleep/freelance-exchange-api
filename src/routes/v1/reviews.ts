import { Router } from 'express';

import { list, show, create, edit, destroy } from 'controllers/reviews';
import { checkJwt } from 'middleware/checkJwt';
import { validatorCreateReview, validatorEditReview } from 'middleware/validation/reviews';

const router = Router();

router.get('/', list);

router.get('/:id', show);

router.post('/', [checkJwt, validatorCreateReview], create);

router.patch('/:id', [checkJwt, validatorEditReview], edit);

router.delete('/:id', [checkJwt], destroy);

export default router;
