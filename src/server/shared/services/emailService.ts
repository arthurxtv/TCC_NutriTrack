import nodemailer from 'nodemailer';

export const EmailService = {
  async enviarRecuperacao(email: string, token: string): Promise<void> {
    const transporte = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_SENHA },
    });
    await transporte.sendMail({
      from: { name: 'Equipe NutriTrack', address: process.env.EMAIL_USER! },
      to: email,
      subject: 'Recuperação de senha',
      html: `<p>Use o código abaixo no app para redefinir sua senha:</p><h2>${token}</h2><p>Válido por 15 minutos. Use somente uma vez.</p>`,
    });
  },
};
