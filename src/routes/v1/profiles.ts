import { Router } from 'express';

import { list, show, create, edit, destroy } from 'controllers/profiles';
import { checkJwt } from 'middleware/checkJwt';
import { validatorCreateProfile, validatorEditProfile } from 'middleware/validation/profiles';

const router = Router();

router.get('/', [checkJwt], list);

router.get('/:login', [checkJwt], show);

router.post('/', [checkJwt, validatorCreateProfile], create);

router.patch('/:login', [checkJwt, validatorEditProfile], edit);

router.delete('/:login', [checkJwt], destroy);

export default router;
