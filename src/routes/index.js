const { Router } = require('express');
const authRoutes = require('./auth.routes');
const timeOffRoutes = require('./timeOff.routes');

const router = Router();

router.use('/auth', authRoutes);
router.use('/time-off', timeOffRoutes);

module.exports = router;
