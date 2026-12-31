import { handleRoute } from '@/lib/utils/api-adapter';

export const GET = handleRoute(async (_req, res) => {
  res.json({
    status: 'ok',
    service: 'involtrix-internship',
    timestamp: new Date().toISOString(),
  });
});
