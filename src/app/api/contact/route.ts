import {NextResponse} from 'next/server';
import {Resend} from 'resend';
import {validateContact} from '@/components/Contact/validate';

type Body = {
  name?: string;
  email?: string;
  message?: string;
  company?: string; // honeypot — humans never fill this
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({error: 'invalid'}, {status: 400});
  }

  // Honeypot: a filled `company` means a bot. Pretend success, send nothing.
  if (body.company && body.company.trim() !== '') {
    return NextResponse.json({ok: true});
  }

  const result = validateContact({
    name: body.name ?? '',
    email: body.email ?? '',
    message: body.message ?? ''
  });
  if (!result.valid) {
    return NextResponse.json({error: 'validation', fields: result.errors}, {status: 400});
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error('Contact form: RESEND_API_KEY or CONTACT_TO_EMAIL not configured');
    return NextResponse.json({error: 'server'}, {status: 500});
  }

  const resend = new Resend(apiKey);
  const name = body.name!.trim();
  const email = body.email!.trim();
  const message = body.message!.trim();

  const {error} = await resend.emails.send({
    from: 'voxlopes contact <onboarding@resend.dev>', // test sender until F6 verified domain
    to,
    replyTo: email,
    subject: `New message from ${name} — voxlopes`,
    text: `From: ${name} <${email}>\n\n${message}`
  });

  if (error) {
    console.error('Contact form: Resend error', error);
    return NextResponse.json({error: 'server'}, {status: 500});
  }

  return NextResponse.json({ok: true});
}
