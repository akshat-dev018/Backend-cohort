import {ChatGroq} from "@langchain/groq"
import dotenv from "dotenv";
import readline from "node:readline/promises";
import{tool, createAgent} from "langchain";
import * as z from "zod";


dotenv.config();


const events = [];

const createEventTool = tool(
    // input always has to be object
    async function ({date,title,description,})
     {

        console.log("Creating event",{date,title,description});

        events.push({
            date,
            title,
            description,
        })
        return "Event created"
    },
    // describe the input
    {
        name:"createEvent",
        description: " Create a new event with date, title, description ",
        schema:z.object({
            date:z.string(),
            title:z.string(),
            description:z.string()
        })
    }
)

const getEventsTool = tool(
    async function({}){

        console.log("Retrieving events",events);

        return events
    },
    {
        name:"getEvents",
        description:"Retrieves all event",
        schema:z.object({})
    }
)

const rl = readline.createInterface({
    input:process.stdin,
    output:process.stdout,
});

const model = new ChatGroq({
    model:"openai/gpt-oss-120b",
    apiKey:process.env.GROQ_API_KEY
});

const agent = createAgent({
    model,
    tools:[createEventTool,getEventsTool]
})

while(true){

    const userInput = await rl.question("Enter your input:")

    const stream = await agent.stream({
        messages:[
            {
                role:"user",
                content:userInput
            },]
    },
    {streamMode:"messages"})

    for await(const [chunk,metadata] of stream){
        process.stdout.write(chunk.content)
    }

    process.stdout.write("\n");

}