import { createReactAgent } from "@langchain/langgraph/prebuilt"
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { tool } from "@langchain/core/tools"
import { z } from "zod";
import dotenv from "dotenv";
import { MemorySaver } from "@langchain/langgraph";
dotenv.config();

const model = new ChatGoogleGenerativeAI({
  model: "models/gemini-2.5-flash", // Free-tier model - use pro
  maxOutputTokens: 2048,
  temperature: 0.7,
  apiKey: process.env.GOOGLE_API_KEY,
});

const weatherTool = tool(async({query})=>{
    console.log('Query : ' + query);
    return 'The Weather in Tokoyo is Sunny';
},{
    name: 'weather',
    description: 'Get the weather in a given location', // this is import for LLM, helps to understand when to use this Tool
    schema: z.object({
        query: z.string().describe('use this query to search for weather')
    })
})


// let's create a Tool which can execute JS Code
const JsExecutor = tool(async({code})=>{
    console.log(" I should run the following code: ");
    console.log(code);
    console.log("-------------------------");

    const response = await fetch(process.env.EXECUTOR_URL || '',{
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({code})
    });

    const result = await response.json();
    console.log('Result : ', result);

    return result;
},
{
    name: 'Run_Javascript_code_tool',
        description: `
      Run general purpose javascript code. 
      This can be used to access Internet or do any computation that you need. 
      The output will be composed of the stdout and stderr. 
      The code should be written in a way that it can be executed with javascript eval in node environment.
    `,
    schema: z.object({
        code: z.string().describe('code to run')
    })
}
)

const checkpointSaver = new MemorySaver();

export const agent = createReactAgent({
    llm: model,
    tools: [weatherTool, JsExecutor],
    checkpointSaver
});