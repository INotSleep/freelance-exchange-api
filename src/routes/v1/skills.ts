import { Router } from 'express';

import { list, show, create, edit, destroy } from 'controllers/skills';
import { checkJwt } from 'middleware/checkJwt';
import { validatorCreateSkill, validatorEditSkill } from 'middleware/validation/skills';

const router = Router();

router.get('/', [checkJwt], list);

router.get('/:name', [checkJwt], show);

router.post('/', [checkJwt, validatorCreateSkill], create);

router.patch('/:name', [checkJwt, validatorEditSkill], edit);

router.delete('/:name', [checkJwt], destroy);

export default router;
