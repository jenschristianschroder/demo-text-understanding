import { Router, Request, Response } from 'express';

export const healthRouter = Router();

healthRouter.get('/startup', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

healthRouter.get('/live', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

healthRouter.get('/ready', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});
