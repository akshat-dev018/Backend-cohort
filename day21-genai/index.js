import {ChatGroq} from "@langchain/groq"
import dotenv from "dotenv";
import readline from "node:readline/promises";

dotenv.config();

const rl = readline.createInterface({
    input:process.stdin,
    output:process.stdout,
});

const model = new ChatGroq({
    model:"openai/gpt-oss-120b",
    apiKey:process.env.GROQ_API_KEY
});

const messages = [];

while (true) {
    const userInput = await rl.question("Enter your input: ");

    messages.push({
        role:"user",
        content:userInput
    })

    const response = await model.stream(messages);

    let aiMessage = "";

    for await (const chunk of response) {
        aiMessage +=chunk.content
        process.stdout.write(chunk.content);
    }

    messages.push({
        role:"assistant",
        content:aiMessage
    })

    process.stdout.write("\n");
}

