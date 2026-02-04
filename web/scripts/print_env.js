const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (url) {
    const host = new URL(url).hostname;
    console.log(`SUPABASE_HOST=${host}`);
} else {
    console.log("URL NOT FOUND");
}
