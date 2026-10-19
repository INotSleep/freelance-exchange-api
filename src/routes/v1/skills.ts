import { Router } from 'express';

import { list, show, create, edit, destroy } from 'controllers/skills';
import { checkJwt } from 'middleware/checkJwt';
import { validatorCreateSkill, validatorEditSkill } from 'middleware/validation/skills';

const router = Router();

router.get('/', list);

router.get('/:name', show);

router.post('/', [checkJwt, validatorCreateSkill], create);

router.patch('/:name', [checkJwt, validatorEditSkill], edit);

router.delete('/:name', [checkJwt], destroy);

export default router;
