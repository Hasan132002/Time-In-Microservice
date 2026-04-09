const { Router } = require('express');
const timeOffController = require('../controllers/timeOff.controller');
const { authenticate, authorize } = require('../middlewares/auth');
const { validate, validateParams } = require('../middlewares/validate');
const {
  createTimeOffSchema,
  objectIdSchema,
  userIdParamSchema,
} = require('../utils/validationSchemas');

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Time Off
 *   description: Time-off request management
 */

/**
 * @swagger
 * /api/time-off/request:
 *   post:
 *     summary: Create a new time-off request
 *     tags: [Time Off]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - startDate
 *               - endDate
 *             properties:
 *               startDate:
 *                 type: string
 *                 format: date
 *                 example: "2026-05-01"
 *               endDate:
 *                 type: string
 *                 format: date
 *                 example: "2026-05-05"
 *               reason:
 *                 type: string
 *                 example: Family vacation
 *               type:
 *                 type: string
 *                 enum: [vacation, sick, personal, other]
 *                 example: vacation
 *     responses:
 *       201:
 *         description: Time-off request created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/TimeOffRequest'
 *       400:
 *         description: Validation error or insufficient balance
 *       409:
 *         description: Overlapping request exists
 */
router.post(
  '/request',
  authenticate,
  validate(createTimeOffSchema),
  timeOffController.createRequest
);

/**
 * @swagger
 * /api/time-off/{id}/approve:
 *   patch:
 *     summary: Approve a time-off request
 *     tags: [Time Off]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Time-off request ID
 *     responses:
 *       200:
 *         description: Request approved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/TimeOffRequest'
 *       400:
 *         description: Request cannot be approved
 *       404:
 *         description: Request not found
 */
router.patch(
  '/:id/approve',
  authenticate,
  authorize('manager', 'admin'),
  validateParams(objectIdSchema),
  timeOffController.approveRequest
);

/**
 * @swagger
 * /api/time-off/{id}/reject:
 *   patch:
 *     summary: Reject a time-off request
 *     tags: [Time Off]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Time-off request ID
 *     responses:
 *       200:
 *         description: Request rejected
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/TimeOffRequest'
 *       400:
 *         description: Request cannot be rejected
 *       404:
 *         description: Request not found
 */
router.patch(
  '/:id/reject',
  authenticate,
  authorize('manager', 'admin'),
  validateParams(objectIdSchema),
  timeOffController.rejectRequest
);

/**
 * @swagger
 * /api/time-off/{id}/cancel:
 *   delete:
 *     summary: Cancel a time-off request
 *     tags: [Time Off]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Time-off request ID
 *     responses:
 *       200:
 *         description: Request cancelled
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/TimeOffRequest'
 *       403:
 *         description: Can only cancel own requests
 *       404:
 *         description: Request not found
 */
router.delete(
  '/:id/cancel',
  authenticate,
  validateParams(objectIdSchema),
  timeOffController.cancelRequest
);

/**
 * @swagger
 * /api/time-off/user/{userId}:
 *   get:
 *     summary: Get all time-off requests for a user
 *     tags: [Time Off]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Results per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, approved, rejected, cancelled]
 *         description: Filter by status
 *     responses:
 *       200:
 *         description: List of time-off requests
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     requests:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/TimeOffRequest'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         total:
 *                           type: integer
 *                         pages:
 *                           type: integer
 */
router.get(
  '/user/:userId',
  authenticate,
  validateParams(userIdParamSchema),
  timeOffController.getUserRequests
);

/**
 * @swagger
 * /api/time-off/balance/{userId}:
 *   get:
 *     summary: Get leave balance for a user
 *     tags: [Time Off]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     responses:
 *       200:
 *         description: Leave balance
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/LeaveBalance'
 *       404:
 *         description: Balance not found
 */
router.get(
  '/balance/:userId',
  authenticate,
  validateParams(userIdParamSchema),
  timeOffController.getBalance
);

module.exports = router;
