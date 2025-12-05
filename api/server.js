const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

const express = require('express');
const cors = require('cors');
const stripe = require('stripe')('sk_test_51MIEqFI3oqg7LxN01OkJUOOu3dkgCDPmbwiYl6Y46k7xkoLst3novVUj2so1mOl5LbjqM8xslQ1ZpGYLY7vWSawA00IHT9vvom'); // You stripe secret key
const app = express();
const port = 4000;

app.use(cors());
app.use(express.static('public'));
app.use(express.json());


const priceMapping = {
    'prod_RJwMQ5nKmvp7nt': 'price_1QRITJLwnSvfXNcbtLj94fVz', 
}; 

app.post("/checkout", async (req, res) => {
    // console.log(req.body.products);

    try {
        const products = req.body.products;
        console.log(products);
        const lineItems = [];

        products.forEach((product) => {
            if (!product.id || !product.quantity) {
                return res.status(400).send({error: 'Product is missing price or quantity'})
            } 

            lineItems.push({
                price: 'price_1QRITJLwnSvfXNcbtLj94fVz',
                quantity: product.quantity
            });
        });

        

        const session = await stripe.checkout.sessions.create({
            // shipping_address_collection: {allowed_countries: ['US', 'CA', 'GH']},
            payment_method_types: ['card'],
            mode: "payment",
            line_items: lineItems,
            success_url: "http://localhost:5173/success",
            cancel_url: "http://localhost:5173/cancel",
        });

        // res.send({ clientSecret: session.client_secret});
        res.send(JSON.stringify({
            url: session.url
        }))

        // Check if there are items in the cart
        if (!products || products.length === 0) {
            return res.status(400).send({ error: 'No items in the cart' });
        }

    } catch (error) {
        console.error('Error creating checkout session:', error);
        res.status(500).send({ error: 'Failed to create checkout session' });
    }
    
});



// Start server
app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});



/// npm start