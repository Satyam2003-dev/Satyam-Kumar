// Vercel Function: POST /api/contact
// Set RESEND_API_KEY and CONTACT_TO_EMAIL in Vercel → Project → Settings → Environment Variables.
import { clientIp, handleContact } from '../server/contact';

export async function POST(request: Request): Promise<Response> {
  return handleContact(request, process.env, clientIp(request.headers));
}

export async function GET(request: Request): Promise<Response> {
  return handleContact(request, process.env, clientIp(request.headers));
}
