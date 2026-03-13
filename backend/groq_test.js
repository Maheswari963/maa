require("dotenv").config();
const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

async function test() {

  const completion = await groq.chat.completions.create({
    messages: [
      { role: "user", content: "Say hello in one sentence." }
    ],
    model: "llama-3.1-8b-instant"
  });

  console.log(completion.choices[0].message.content);
}

test();
