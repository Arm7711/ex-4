import ejs from 'ejs';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { MAIL_HOST, MAIL_PORT, MAIL_USER, MAIL_PASSWORD } = process.env;

const transporter = nodemailer.createTransport({
  host: MAIL_HOST,
  port: MAIL_PORT,
  secure: false,
  auth: {
    user: MAIL_USER,
    pass: MAIL_PASSWORD,
  },
});

const from = `"Event Management" <${MAIL_USER}>`;

export async function sendMail({ to, subject, template, data, attachments = [] }) {
  const html = await ejs.renderFile(
    path.join(__dirname, `${template}.ejs`),
    data
  );

  return transporter.sendMail({ from, to, subject, html, attachments });
}

export default sendMail;
