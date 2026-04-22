import express from 'express';
import { authenticate } from "./middleware/authMiddleware";
import {authorize} from './middleware/authorize';
import { Role } from "./config/roles";

const router = express.Router();
router.get(
  "/users",
  authenticate,
  authorize([Role.ADMIN]),
  (req, res) => {
    res.json([
      { id: "1", role: Role.ADMIN },
      { id: "2", role: Role.EDITOR },
      { id: "3", role: Role.CONTRIBUTOR }
    ]);
  }
);


router.get('/profile', authenticate, (req, res) => {
  res.json(req.user);
});

router.post(
  '/content',
  authenticate,
  authorize([Role.ADMIN, Role.EDITOR]),
  (req, res) => {
    res.json({ message: 'Content created' });
  }
);

router.delete(
  '/system',
  authenticate,
  authorize([Role.ADMIN]),
  (req, res) => {
    res.json({ message: 'System deleted' });
  }
);

export default router;