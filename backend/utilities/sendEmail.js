
const sendEmail = async (options) => {
    try {
        const BREVO_API_KEY = process.env.BREVO_API_KEY?.trim();
        const EMAIL_USER = process.env.EMAIL_USER?.trim();

        if (!BREVO_API_KEY) {
            throw new Error('BREVO_API_KEY is not configured');
        }

        if (!EMAIL_USER) {
            throw new Error('EMAIL_USER is not configured');
        }

        const data = {
            sender: {
                name: 'Real Estate',
                email: EMAIL_USER
            },
            to: [
                {
                    email: options.to
                }
            ],
            subject: options.subject,
            htmlContent: options.html
        };

        const response = await fetch(
            'https://api.brevo.com/v3/smtp/email',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'api-key': BREVO_API_KEY,
                    'Accept': 'application/json'
                },
                body: JSON.stringify(data)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || `Brevo API Error: ${response.status}`
            );
        }

        console.log('Email sent successfully:', result.messageId);

        return result;

    } catch (error) {
        console.error('Email sending failed:', error.message);
        throw error;
    }
};

export default sendEmail;
