import { Router } from 'express';

import auth from './auth';
import profiles from './profiles';
import reviews from './reviews';
import skills from './skills';
import taskBids from './taskBids';
import tasks from './tasks';
import users from './users';

const router = Router();

router.use('/auth', auth);
router.use('/users', users);
router.use('/profiles', profiles);
router.use('/reviews', reviews);
router.use('/skills', skills);
router.use('/task-bids', taskBids);
router.use('/tasks', tasks);

export default router;
