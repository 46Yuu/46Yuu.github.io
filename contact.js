// Sends the contact form without leaving the page, through FormSubmit (the site has no server).
// The first message ever sent triggers a confirmation email: its link must be clicked once.
const form = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const submitButton = form.querySelector('button[type="submit"]');
const EMAIL = 'henritran46@gmail.com';

const TEXT = document.documentElement.lang === 'fr' ? {
    sending: 'Envoi en cours…',
    sent: 'Merci, votre message est envoyé ! Je vous répondrai par mail.',
    failed: "L'envoi n'a pas fonctionné. Votre message est toujours là : réessayez, ou ",
    mail: 'envoyez-le depuis votre messagerie',
    blank: 'Ce champ est vide.',
    subject: 'Message depuis le portfolio',
} : {
    sending: 'Sending…',
    sent: "Thank you, your message has been sent! I'll reply by email.",
    failed: 'Sending failed. Your message is still here: try again, or ',
    mail: 'send it from your own mail app',
    blank: 'This field is empty.',
    subject: 'Message from the portfolio',
};

function showFailure(data) {
    const link = document.createElement('a');
    link.href = `mailto:${EMAIL}?subject=${encodeURIComponent(data._subject)}&body=${encodeURIComponent(data.message)}`;
    link.textContent = TEXT.mail;
    formStatus.replaceChildren(TEXT.failed, link, '.');
}

// "required" accepts spaces only, so refuse those too.
form.querySelectorAll('[required]').forEach(field => {
    const check = () => field.setCustomValidity(field.value && !field.value.trim() ? TEXT.blank : '');
    field.addEventListener('input', check);
});

form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submitButton.disabled) return;

    const data = Object.fromEntries(new FormData(form));
    data._subject = data.subject.trim() || TEXT.subject;
    delete data.subject;

    submitButton.disabled = true;
    formStatus.textContent = TEXT.sending;
    try {
        const response = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(data),
            signal: AbortSignal.timeout(15000),
        });
        const result = await response.json();
        // FormSubmit answers 200 with success "false" when it refuses a message.
        if (!response.ok || String(result.success) !== 'true') throw new Error(result.message);
        form.reset();
        formStatus.textContent = TEXT.sent;
    } catch (error) {
        console.error('Contact form:', error);
        showFailure(data);
    } finally {
        submitButton.disabled = false;
    }
});
