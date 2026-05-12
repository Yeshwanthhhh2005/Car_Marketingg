import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const FROM = process.env.EMAIL_FROM ?? "AutoPrime <noreply@autoprime.in>";

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

async function send(payload: EmailPayload): Promise<void> {
  if (!resend) {
    console.log(`[DEV EMAIL] To: ${payload.to} | Subject: ${payload.subject}`);
    return;
  }
  await resend.emails.send({ from: FROM, ...payload });
}

export async function sendInspectionScheduled(opts: {
  to: string;
  name: string;
  carTitle: string;
  date: string;
  address: string;
}): Promise<void> {
  await send({
    to: opts.to,
    subject: `Your inspection is scheduled — ${opts.carTitle}`,
    html: `<p>Hi ${opts.name},</p>
<p>Your inspection for <strong>${opts.carTitle}</strong> has been scheduled on <strong>${opts.date}</strong> at ${opts.address}.</p>
<p>Our inspector will arrive within the scheduled window. Please ensure the car and all documents (RC, insurance, service history) are ready.</p>
<p>— AutoPrime Team</p>`,
  });
}

export async function sendOfferMade(opts: {
  to: string;
  name: string;
  carTitle: string;
  offeredPrice: number;
}): Promise<void> {
  await send({
    to: opts.to,
    subject: `We've made an offer for your ${opts.carTitle}`,
    html: `<p>Hi ${opts.name},</p>
<p>We have evaluated your <strong>${opts.carTitle}</strong> and we'd like to offer you <strong>₹${opts.offeredPrice.toLocaleString("en-IN")}</strong>.</p>
<p>Log in to your AutoPrime account to accept or decline the offer.</p>
<p>— AutoPrime Team</p>`,
  });
}

export async function sendTestDriveConfirmed(opts: {
  to: string;
  name: string;
  carTitle: string;
  date: string;
  time: string;
  address: string;
}): Promise<void> {
  await send({
    to: opts.to,
    subject: `Test drive confirmed — ${opts.carTitle}`,
    html: `<p>Hi ${opts.name},</p>
<p>Your test drive for <strong>${opts.carTitle}</strong> is confirmed for <strong>${opts.date} at ${opts.time}</strong> at ${opts.address}.</p>
<p>— AutoPrime Team</p>`,
  });
}

export async function sendCarApproved(opts: {
  to: string;
  name: string;
  carTitle: string;
}): Promise<void> {
  await send({
    to: opts.to,
    subject: `Your listing is live — ${opts.carTitle}`,
    html: `<p>Hi ${opts.name},</p>
<p>Great news! Your car <strong>${opts.carTitle}</strong> has been approved and is now live on AutoPrime.</p>
<p>— AutoPrime Team</p>`,
  });
}
