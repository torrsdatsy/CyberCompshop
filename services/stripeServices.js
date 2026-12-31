const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

async function createStripeCheckoutSession({ memberId, username, amountPhp, hoursCredited }) {
    const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        line_items: [
            {
                price_data: {
                    currency: 'php',
                    product_data: {
                        name: `CyberSpot Time Top-Up (${hoursCredited} hrs)`,
                        description: `Credit balance top-up for member: ${username}`
                    },
                    unit_amount: Math.round(Number(amountPhp) * 100) // PHP -> centavos
                },
                quantity: 1
            }
        ],
        metadata: {
            member_id: String(memberId),
            hours_credited: String(hoursCredited)
        },
        success_url: `${process.env.APP_BASE_URL}/topup-success.html?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.APP_BASE_URL}/index.html`
    });

    return {
        session_id: session.id,
        checkout_url: session.url
    };
}

async function retrieveStripeSession(sessionId) {
    return await stripe.checkout.sessions.retrieve(sessionId);
}

module.exports = { createStripeCheckoutSession, retrieveStripeSession };