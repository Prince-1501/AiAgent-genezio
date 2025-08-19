import express from "express"
import cors from "cors"

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cors({ origin: '*' }));

async function evalAndCaptureOutput(code) {
  const oldLog = console.log;
  const oldError = console.error;

  const output = [];
  const errorOutput = [];

  console.log = (...args) => output.push(args.join(' '));
  console.error = (...args) => errorOutput.push(args.join(' '));

  try {
    await eval(code);
  } catch (error) {
    errorOutput.push(error.message);
  }

  console.log = oldLog;
  console.error = oldError;

  return { stdout: output.join('\n'), stderr: errorOutput.join('\n') };
}

app.post('/', async(req, res)=>{
    const {code} = req.body;
    console.log('Running Executor Code');
    console.log(code);
    const result = await evalAndCaptureOutput(code);
    console.log('Executor Result : ', result);
    res.json(result);
});

app.listen(PORT, ()=>{
    console.log(`Executor server is up and running on port : ${PORT}`);
})