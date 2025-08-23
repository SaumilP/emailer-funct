import { NextResponse } from "next/server";
import { Resend } from 'resend';

// Initialize Resend
const resend = new Resend(process.env.RESEND_API_KEY);
const fromEmail = process.env.RESEND_FROM_EMAIL;
const targetEmail = process.env.TARGET_EMAIL;

// Let Vercel know not to parse the body automatically
export const config = {
  api: {
    bodyParser: false,
  },
};

export async function POST(request) {
  try {
    const formData = await request.formData();

    // 2. Extract fields using formData.get()
    const fullname = formData.get('fullname');
    const company = formData.get('company');
    const email = formData.get('email');
    const phone = formData.get('phone');
    const message = formData.get('message');
    const needsNDA = formData.get('needsNDA') === 'on';

    // 3. Process the file attachment
    const file = formData.get('file');
    let attachments = [];
    if (file instanceof File) {
      const buffer = Buffer.from(await file.arrayBuffer());
      attachments.push({
        filename: file.name,
        content: buffer,
      });
    }

    // 4. Build the email content
    let htmlContent = `
      <p><strong>Name:</strong> ${fullname}</p>
      <p><strong>Company:</strong> ${company}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Phone:</strong> ${phone}</p>
      <p><strong>NDA Required:</strong> ${needsNDA ? 'Yes' : 'No'}</p>
      <p><strong>Message:</strong></p>
      <p>${message}</p>
    `;

    // 5. Send the email with Resend
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: targetEmail,
      subject: `New contact-us submission from ${fullname}`,
      html: htmlContent,
      attachments,
    });

    if (error) {
      return NextResponse.json({ message: 'Error sending email', error }, { status: 500 });
    }

    return NextResponse.json({ success: true, data}, { status: 200 });

  } catch (err) {
    console.error(err);
    return NextResponse.json({  success: false, error: (err as Error).message }, { status: 500 });
  }
}

// export async function POST(request: Request) {
//   try {
//     if (request.method !== 'POST') {
//       return NextResponse.json({ data: 'Method not allowed'}, { status: 405});
//     }
//     const form = formidable({ multiples: false });

//     const { fields, files } = await new Promise<{ fields: any; files: any }>(
//       (resolve, reject) => {
//         form.parse(request, (err, fields, files) => {
//           if (err) reject(err);
//           else resolve({ fields, files });
//         });
//       }
//     );

//     // Access text fields
//     const fullName = fields.fullName;
//     const company = fields.company;
//     const email = fields.email;
//     const phone = fields.phone;
//     const message = fields.message;
//     const needsNDA = fields.needsNDA;

//     // Access uploaded file
//     const uploadedFile = files.file;
//     const emailContent = `New web-contact form submission:=
//     Full Name: ${fullName}
//     Company Name: ${company}
//     Work Email: ${email}
//     Phone Number: ${phone}
//     NDA Required: ${needsNDA ? 'Yes' : 'No'}
//     Message: ${message}`;

//     console.log('emailContent =>', JSON.stringify(emailContent));
//     const resp = await fetch('https://api.resend.com/emails', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//         Authorization: `Bearer ${RESEND_API_KEY}`,
//       },
//       body: JSON.stringify({
//         from: 'source@email.com',
//         to: ['target@email.com'],
//         subject: 'Web Contact-us submission',
//         html: `${emailContent}`,
//       }),
//     });

//     if (resp.ok) {
//       const data = await resp.json();
//       return NextResponse.json({ success: true, data: data}, { status: 200});
//     }
//   } catch (err) {
//     console.error(err);
//     return NextResponse.json({  success: false, error: (err as Error).message }, { status: 500 });
//   }
// }

// ====== LOCAL TESTED VERSION =====
// export async function POST() {
//   const res = await fetch('https://api.resend.com/emails', {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//       Authorization: `Bearer ${RESEND_API_KEY}`,
//     },
//     body: JSON.stringify({
//       from: 'source@email.com',
//       to: ['target@email.com'],
//       subject: 'hello world',
//       html: '<strong>it works!</strong>',
//     }),
//   });

//   if (res.ok) {
//     const data = await res.json();
//     return Response.json(data);
//   }
// }