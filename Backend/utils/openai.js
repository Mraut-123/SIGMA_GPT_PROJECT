// import OpenAI from "openai";

// const openai = new OpenAI({
//     apiKey: process.env.OPENAI_API_KEY,
// });

// /**
//  * 🔥 STREAM RESPONSE (Production Ready)
//  */
// export async function streamOpenAIResponse({
//     userMessage,
//     onToken,
//     onStart,
//     onEnd,
//     onError
// }) {
//     try {
//         if (onStart) onStart();

//         const stream = await openai.chat.completions.create({
//             model: "gpt-4o-mini",
//             messages: [{
//                 role: "user",
//                 content: userMessage
//             }],
//             stream: true,
//             temperature: 0.7
//         });

//         let fullText = "";

//         for await (const chunk of stream) {

//             // ✅ SAFE ACCESS (no ?.)
//             const token =
//                 chunk &&
//                 chunk.choices &&
//                 chunk.choices[0] &&
//                 chunk.choices[0].delta &&
//                 chunk.choices[0].delta.content;

//             if (token) {
//                 fullText += token;

//                 if (onToken) {
//                     onToken(token);
//                 }
//             }
//         }

//         if (onEnd) onEnd(fullText);

//         return fullText;

//     } catch (error) {
//         console.error("Streaming Error:", error);

//         if (onError) onError(error);

//         throw error;
//     }
// }


import OpenAI from "openai";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export default async function getOpenAIAPIResponse(userMessage) {
    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "user", content: userMessage }
            ],
            temperature: 0.7,
        });

        return completion.choices[0].message.content;

    } catch (error) {
        console.error("OpenAI Error:", error);
        throw new Error("Failed to generate AI response");
    }
}



// import OpenAI from "openai";

// const openai = new OpenAI({
//     apiKey: process.env.OPENAI_API_KEY,
// });

// export default async function getOpenAIAPIResponse(userMessage) {
//     try {
//         const completion = await openai.chat.completions.create({
//                 model: "gpt-4o-mini",
//                 // model: "gpt-4.1-mini",
//                 messages: [
//                     { role: "user", content: userMessage } // <- string wrapped in object
//                 ],
//                 //stream: true
//                 temperature: 0.7,
//             }

//         );


//         return completion.choices[0].message.content;

//     } catch (error) {
//         console.error("OpenAI Error:", error);
//         throw new Error("Failed to generate AI response");
//     }
// };