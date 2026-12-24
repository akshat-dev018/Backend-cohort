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

while (true) {
    const userInput = await rl.question("Enter your input: ");

    const response = await model.stream([
        {
            role: "user",
            content: userInput,
        },
    ]);

    for await (const chunk of response) {
        process.stdout.write(chunk.content);
    }

    process.stdout.write("\n");
}

rl.close();