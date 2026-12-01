export const MAIL_VIEWS: Record<string, URL> = {
    'layout.html': new URL('../views/layout.html.hbs', import.meta.url),
    'partials/code.html': new URL('../views/partials/code.html.hbs', import.meta.url),
    'partials/code.text': new URL('../views/partials/code.text.hbs', import.meta.url),
    'sign-in-code.html': new URL('../views/sign-in-code.html.hbs', import.meta.url),
    'sign-in-code.text': new URL('../views/sign-in-code.text.hbs', import.meta.url),
    'verify-email.html': new URL('../views/verify-email.html.hbs', import.meta.url),
    'verify-email.text': new URL('../views/verify-email.text.hbs', import.meta.url),
    'password-reset.html': new URL('../views/password-reset.html.hbs', import.meta.url),
    'password-reset.text': new URL('../views/password-reset.text.hbs', import.meta.url),
    'welcome.html': new URL('../views/welcome.html.hbs', import.meta.url),
    'welcome.text': new URL('../views/welcome.text.hbs', import.meta.url),
};
