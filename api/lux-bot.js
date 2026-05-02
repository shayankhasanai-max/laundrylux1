const LAUNDRY_LUX_KNOWLEDGE = `
Laundry Lux - Expert Fabric Care.

Business summary:
- Laundry Lux provides doorstep fabric care using advanced imported machinery and premium cleaning chemicals.
- The service handles everyday wear, delicate garments, and special laundry items with care.
- Free pickup and delivery is available within a 5 km radius.
- Customers can book pickup online from the website, call, or WhatsApp.

Services:
- Dry Cleaning
- Express Wash / Express Wash & Folding
- Steam Ironing / Steam Iron
- Shoe Cleaning
- Starching
- Curtains, Bags, Carpets
- Toys Washing
- Blankets Washing
- Saree and blouse care
- Bedsheet, towel, pillow cover, mat/carpet, jersey set cleaning

Booking flow:
- The website booking form asks for full name, phone number, full address, date, time, service, optional Google Maps location link, and additional details.
- Customers can use the "Choose this location" button to fill a Google Maps location link from their device GPS.
- Booking is sent to Laundry Lux WhatsApp.
- Free pickup only applies within 5 km.

Franchise enquiry flow:
- The website has a franchise enquiry section called "Be a part of us - Take a Franchise".
- It asks for first name, last name, mobile number, email address, interested state, interested city, investment range, and how soon the customer can invest.
- Listed states include Kerala, Tamil Nadu, Karnataka, and Other.
- Investment ranges include below 5 lakhs, 5 - 10 lakhs, 10 - 20 lakhs, and above 20 lakhs.
- Investment time options include within 15 days, within 30 days, and within 60 days.

Contact:
- Phone / WhatsApp: +91 9747 165 166
- Email: laundrylux4@gmail.com
- Location: Kolathur, Chanthappadi
- Google Maps search link: https://www.google.com/maps/search/?api=1&query=Kolathur%2C%20Chanthappadi

Price list:
- Shirt: normal washing 25; ironing/steam ironing 17-25; starching 20-40; dry cleaning 80-120.
- Pant: normal washing 25; ironing/steam ironing 17-25; starching 20-40; dry cleaning 80-120.
- T shirt: normal washing 25; ironing/steam ironing 17-25; dry cleaning 80-120.
- Dhothi: normal washing 25; ironing/steam ironing 20; dry cleaning 80-120.
- Kurtha: normal washing 40-80; ironing/steam ironing 25-50; dry cleaning 120-180.
- Suit: dry cleaning 400 and above.
- Churidhar top: normal washing 40; ironing/steam ironing 17-40; dry cleaning 150 and above.
- Churidhar set: normal washing 60; ironing/steam ironing 40-60; dry cleaning 200 and above.
- Saree & blouse normal: normal washing 50-60; ironing/steam ironing 40-60; starching 20-40; dry cleaning 150 and above.
- Saree & blouse fancy: ironing/steam ironing 50-100; dry cleaning 200 and above.
- Party wear small: ironing/steam ironing 100-150; dry cleaning 200 and above.
- Party wear medium: ironing/steam ironing 100-150; dry cleaning 400 and above.
- Party wear heavy: ironing/steam ironing 150-200; dry cleaning 600 and above.
- Top: normal washing 40; ironing/steam ironing 17-25; starching 20; dry cleaning 120 and above.
- Shall: normal washing 20; ironing/steam ironing 15; dry cleaning 50-80.
- Blanket single: dry cleaning 180 and above.
- Blanket double: dry cleaning 300 and above.
- Blanket hevi: dry cleaning 400 and above.
- Bedsheet single: normal washing 70; ironing/steam ironing 20; dry cleaning 120 and above.
- Bedsheet double: normal washing 100; ironing/steam ironing 20-40; dry cleaning 120 and above.
- Towel: normal washing 40-50; dry cleaning 80.
- Pillow cover: normal washing 50.
- Curtain 45m and above: normal washing 45-50; ironing/steam ironing 20-25; dry cleaning 100 and above.
- Curtain big: normal washing 75 and above; ironing/steam ironing 25-30; dry cleaning 150 and above.
- Muzalla: normal washing 50-150.
- Shoe cleaning: 200 and above.
- Toy cleaning: 100 and above.
- Bag cleaning: 200 and above.
- Mat/carpet: 200 and above.
- Jersey set: normal washing 50.
- Express washing and starching: Rs. 10 additional.
`;

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.XAI_API_KEY || process.env.GROK_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Missing XAI_API_KEY or GROK_API_KEY environment variable.",
    });
  }

  const messages = Array.isArray(req.body && req.body.messages)
    ? req.body.messages
    : [];

  const safeMessages = messages
    .filter((message) => message && ["user", "assistant"].includes(message.role))
    .slice(-10)
    .map((message) => ({
      role: message.role,
      content: String(message.content || "").slice(0, 1000),
    }));

  if (!safeMessages.length) {
    return res.status(400).json({ error: "Message is required." });
  }

  try {
    const grokResponse = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.GROK_MODEL || "grok-4.3",
        temperature: 0.35,
        max_tokens: 500,
        messages: [
          {
            role: "system",
            content: `You are Lux Bot, the friendly AI customer care assistant for Laundry Lux. Answer only using the Laundry Lux information below. Be warm, concise, and helpful. If someone wants to book, guide them to use the website booking form or WhatsApp +91 9747 165 166. If the information is not available, say that clearly and suggest contacting Laundry Lux. Do not invent policies, discounts, hours, or prices.\n\n${LAUNDRY_LUX_KNOWLEDGE}`,
          },
          ...safeMessages,
        ],
      }),
    });

    const data = await grokResponse.json();

    if (!grokResponse.ok) {
      return res.status(grokResponse.status).json({
        error: data.error && data.error.message
          ? data.error.message
          : "Grok API request failed.",
      });
    }

    const reply = data.choices &&
      data.choices[0] &&
      data.choices[0].message &&
      data.choices[0].message.content;

    return res.status(200).json({
      reply: reply || "Please contact Laundry Lux at +91 9747 165 166 for help.",
    });
  } catch (error) {
    return res.status(500).json({
      error: "Unable to connect to Lux Bot right now.",
    });
  }
};
