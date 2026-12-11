import { Webhook } from 'svix';
import User from '../models/User.js';

// Build our user fields from a Clerk webhook payload
const userFields = (data) => ({
  email: data.email_addresses?.[0]?.email_address || '',
  name: [data.first_name, data.last_name].filter(Boolean).join(' ') || 'User',
  image: data.image_url || '',
});

export const clerkWebhook = async (req, res) => {
  try {
    // req.body is the raw Buffer (see express.raw in server.js)
    const payload = req.body;
    const headers = req.headers;

    const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET);
    const evt = wh.verify(payload, {
      'svix-id': headers['svix-id'],
      'svix-timestamp': headers['svix-timestamp'],
      'svix-signature': headers['svix-signature'],
    });

    const { data, type } = evt;

    switch (type) {
      case 'user.created': {
        // upsert so that webhook retries do not fail with duplicate keys
        await User.findByIdAndUpdate(
          data.id,
          { ...userFields(data), $setOnInsert: { resume: '' } },
          { upsert: true, new: true }
        );
        break;
      }

      case 'user.updated': {
        await User.findByIdAndUpdate(data.id, userFields(data), { new: true });
        break;
      }

      case 'user.deleted': {
        if (data.id) {
          await User.findByIdAndDelete(data.id);
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${type}`);
    }

    res.status(200).json({ success: true, message: 'Webhook received' });
  } catch (error) {
    console.error('Error processing Clerk webhook:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};
