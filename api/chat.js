// Vercel runs this file as /api/chat. The key comes from the project's environment variables.
import { fromEnv } from '../server/chat-core.mjs';
import { facts } from '../server/facts.mjs';
const handle = fromEnv(process.env, facts);
export function POST(request) { return handle(request, request.headers.get('x-real-ip')); }
export const GET = request => handle(request);
