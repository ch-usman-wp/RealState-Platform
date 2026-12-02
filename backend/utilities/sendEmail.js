const sendEmail = async (options) => {
    try {

        const BREVO_API_KEY = process.env.BREVO_API_KEY?.trim();
        if (!BREVO_API_KEY) {
            throw new Error('BREVO_API_KEY is not configured');
        }
        const data = {
            sender: { name : "Real State", 
                email: process.env.EMAIL_USER
            },
            to: [{ email: options.to }],
            subject: options.subject,
            htmlContent: options.html,  
        }

        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-key': BREVO_API_KEY,
                'Accept': 'application/json',
            },
            body: JSON.stringify({
                sender: { email: options.from },
                to: [{ email: options.to }],
                subject: options.subject,
                htmlContent: options.html,
            }),
        });
        const result = await response.json();

        if (!response.ok) {
            throw new Error(`Failed to send email. Status: ${response.status}`, result);
        }

        
    } catch (error) {
        
    }
}
