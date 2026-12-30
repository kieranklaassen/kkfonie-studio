# The command line and the MCP server

The program `kkfonie-studio` runs its tools in two ways. You type a tool and its
arguments in a terminal, or an MCP client starts it as a server and lets a language
model call the same tools. Both get the same answers.

[headless.md](./headless.md) says how to install it, what each tool does and where its
work is kept. This page says how to call it.

```sh
kkfonie-studio make-sound from=owl
```

```
owl@1 is made.
file: /home/you/songs/live-mix/owl/owl@1.wav
picture: /home/you/songs/live-mix/owl/owl@1.png
layers: call (voiced), answer (voiced), air (blown)

Owl: no problem found. 2.3 s, 2 channels, 48 kHz

whole: -14.5 LUFS, loudest moment -9.6 LUFS over 50 ms, -11.5 over 400 ms, peak -6.0 dBTP, sides 16.7 dB under the middle
balance, in dB beside an even mix that is as loud: sub -41.1, bass -23.7, low mids +9.2, mids -5.4, upper mids -31.4, highs -41.7, air -58.2
over time, in LUFS: 0:00 -15.4, 0:01 -16.2

This was measured, and nobody has heard it. Ask the person to listen before you change more.
A change to it is sent as {"from": "owl@1", "change": {…}}.
```

The command an MCP client starts:

```sh
kkfonie-studio mcp
```

File paths are shortened on this page. Everything else is as the program printed it.

## The command line

| Command                             | What it does                                                         |
| ----------------------------------- | -------------------------------------------------------------------- |
| `kkfonie-studio <tool> <arguments>` | Calls a tool. Write its name with dashes or underscores              |
| `kkfonie-studio help`               | Says what the program is, which tools it has and how they are called |
| `kkfonie-studio help <tool>`        | Says what a tool does and what each of its arguments is              |
| `kkfonie-studio mcp`                | Serves the tools to a client over standard input and output          |
| `kkfonie-studio --version`          | Prints the version, and after a plus sign the build                  |

`kkfonie-studio` alone prints the help too. So does `kkfonie-studio tool help`: a leading
`tool` is ignored, and `help` can come before or after the name of a tool.

### Arguments

You can write them in four ways, which all make the same call:

| How                                 | Example                                                             |
| ----------------------------------- | ------------------------------------------------------------------- |
| Each by itself, as `name=value`     | `kkfonie-studio make-sound from=owl change='{"seconds":3}'`         |
| One JSON object                     | `kkfonie-studio make-sound '{"from":"owl","change":{"seconds":3}}'` |
| The path of a file with that object | `kkfonie-studio make-sound longer.json`                             |
| The object on standard input        | `cat longer.json \| kkfonie-studio make-sound -`                    |

Do not mix them. An object, a file or `-` holds all the arguments, and only options can
stand beside it. If it is a piece, a sound recipe or a bank by itself, it is read as the
`piece`, `sound` or `bank` of the call, and the answer says so.

When a tool takes one text or a list of texts, you can put it first by itself:
`kkfonie-studio measure-audio kick.wav`, `kkfonie-studio music-guide movement`,
`kkfonie-studio describe-sounds owl`. Other arguments can follow by name:
`kkfonie-studio measure-audio kick.wav to=4`. A name ending in `.json`, or a file that
starts like JSON, is still read as the arguments.

With `name=value` the tool decides how a value is read:

- A text stays as it is. Quote it to use spaces: `text="soft kick"`.
- A number, `true` and `false` are read where the tool takes one.
- An object or a list is JSON, or the path of a file with only that in it:
  `change=shorter.json`, where the file has `{"seconds":1.5}`. One word is a list of one:
  `sounds=owl`. Write several as a list: `sounds='["owl","kick"]'`.
- A name alone is `true`: `kkfonie-studio make-sound from=owl change='{"seconds":3}' check`.
- `null` is null: `kkfonie-studio label-sound "Closed hat" rejected=null person` says that
  a sound called "Closed hat" can be used again. It has to be a sound of
  [your own library](./sound-library.md), and a new library has none.

A link in a value ends at its question mark. A path starts from the folder you are in,
and `~` is your home folder.

### Options

Options can stand anywhere in the command.

| Option           | What it does                                                                                                   | When left out                                      |
| ---------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `--out <folder>` | Where what is made is kept. `--out=<folder>` is the same                                                       | `./live-mix` for a command, `~/live-mix` for `mcp` |
| `--threads <n>`  | How many threads work at once at most, 1 to 999. Fewer take less memory. The sound is the same with any number | One per core                                       |
| `--help`, `-h`   | The help, or the help of the tool in the same command                                                          |                                                    |
| `--version`      | The version                                                                                                    |                                                    |

### What comes out

The answer goes to standard output, and nothing else does, so you can pipe it. Progress
goes to standard error: one line that is rewritten in a terminal, or one line every five
seconds at most in a log.

| Exit code | When                                                                        |
| --------- | --------------------------------------------------------------------------- |
| 0         | The tool did what was asked                                                 |
| 1         | It did not. The answer says why and what to send instead                    |
| 2         | The command could not be read. Standard error says why, and nothing was run |
| 129       | The terminal it ran in was closed                                           |
| 130       | Ctrl-C ended it                                                             |
| 143       | It was told to end, as `timeout` does                                       |

A command waits for its work as long as it takes, and a long piece takes minutes
([how long](./headless.md#speed-and-memory)). If a script or an agent gives a command less
time than that, it ends it halfway. Give it more time, or run it in the background.

When the program ends, everything it was running ends too. What you sent for a piece, a
sound effect or a rehearsal is kept as a draft before anything is made. The first line on
standard error says so, and `kkfonie-studio make-music from=first-light@draft` goes on from
it. A bake keeps no draft: what it made is in the game's folder, and the same command makes
the rest.

### When a command is wrong

```sh
kkfonie-studio make-sound form=owl
kkfonie-studio make-musik
kkfonie-studio make-sound '{"from":"owl"'
kkfonie-studio make-sound from=owl --outt songs
```

```
make_sound was not run:
- "form" is not a known property. Was "from" meant?
kkfonie-studio: There is no tool "make-musik". Was "make-music" meant? "kkfonie-studio help" names all there are.
kkfonie-studio: What was given is no JSON: Expected ',' or '}' after property value in JSON at position 13 (line 1 column 14). In a shell JSON stands between single quotes. With an apostrophe in it, it is best put in a file.
kkfonie-studio: There is no option "--outt". Was "--out" meant? The arguments of a tool are written without dashes, as name=value.
```

The first exits with 1 and the others with 2. A word near no tool name, such as
`kkfonie-studio sing`, is answered with the list of tools.

## The server

An MCP client starts the server on the same computer and talks to it over standard input
and output. It opens no port, needs no account and serves only the client that started
it. It runs as long as its input is open.

Give the client this:

| What            | Value                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------ |
| The transport   | stdio                                                                                                  |
| The command     | `kkfonie-studio`, or its full path, such as `/home/you/kkfonie-music/node_modules/.bin/kkfonie-studio` |
| Its arguments   | `mcp`, and `--out` with a folder if `~/live-mix` is not where you want the files: `mcp --out ~/songs`  |
| Its environment | Nothing. `LIVE_MIX_HOME` moves the library of your own sounds and the records away from `~/.live-mix`  |

Two things often go wrong here:

- A client that was not started from a terminal may not find `kkfonie-studio`, because
  it does not have your terminal's `PATH`. Give the full path.
- The official client libraries pass on only `HOME`, `PATH` and a few other variables, so
  `LIVE_MIX_HOME` has to be set in the client's own settings.

For Claude Code, the line is on [headless.md](./headless.md#use-it-from-an-agent).

### From TypeScript

`npm install @modelcontextprotocol/sdk@1.32.2` in a folder gets the library. Save this
there as an `.mjs` file and run it:

```js
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const client = new Client({ name: 'my-program', version: '1.0.0' })
await client.connect(
  new StdioClientTransport({ command: 'kkfonie-studio', args: ['mcp', '--out', './made'] }),
)
const { tools } = await client.listTools()
console.log(tools.map(({ name }) => name).join(', '))

const answer = await client.callTool(
  { name: 'make_sound', arguments: { from: 'owl', picture: true } },
  undefined,
  { onprogress: ({ progress, message }) => console.log(`${Math.round(progress * 100)}%`, message) },
)
for (const part of answer.content) {
  console.log(part.type === 'text' ? part.text : `a picture, ${part.mimeType}`)
}
await client.close()
```

It prints this, with the owl's report in place of the dots:

```
music_guide, find_sounds, sound_folders, describe_sounds, try_sounds, add_sounds, fetch_sounds, label_sound, make_instrument, make_music, make_sound, rehearse_game_audio, bake_game_audio, measure_audio, read_notes, make_profile, make_reel, keep_verdict
0% 0 of 1 variations are made
97% drawing
owl@1 is made.
…
a picture, image/png
```

With the newer library, `@modelcontextprotocol/client` 2.5.0, import from
`@modelcontextprotocol/client` and `@modelcontextprotocol/client/stdio`, and leave out the
`undefined` in `callTool`.

### From Python

`pip install mcp==2.3.0` gets the library:

```python
import anyio
from mcp import StdioServerParameters
from mcp.client.client import Client
from mcp.client.stdio import stdio_client

SERVER = StdioServerParameters(command="kkfonie-studio", args=["mcp", "--out", "./made"])


async def how_far(done, total, said):
    print(f"{done:.0%} {said}")


async def main():
    async with Client(stdio_client(SERVER)) as client:
        tools = (await client.list_tools()).tools
        print(", ".join(tool.name for tool in tools))
        asked = {"from": "owl", "picture": True}
        answer = await client.call_tool("make_sound", asked, progress_callback=how_far)
        for part in answer.content:
            print(part.text if part.type == "text" else f"a picture, {part.mime_type}")


anyio.run(main)
```

### By hand

Each JSON message is one line. This is a whole session:

```sh
cat > ask.jsonl <<'EOF'
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"by-hand","version":"1"}}}
{"jsonrpc":"2.0","method":"notifications/initialized"}
{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"find_sounds","arguments":{"text":"owl","kind":"recipe","limit":1}}}
EOF
(cat ask.jsonl; sleep 6) | kkfonie-studio mcp
```

The second line that comes back:

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "What comes with Kkfonie Studio:\n- owl: sound effect (creatures), 1.9 s, plays D2 to D6. An owl hoots twice in a forest at night.\n\nA part plays one with {\"sound\":\"owl\"}. make_sound makes another of a sound effect: {\"from\":\"owl\"}. describe_sounds has all that is known of any."
      }
    ],
    "isError": false
  }
}
```

`sleep` keeps the input open while the answer is made. Without it the server ends with
its input, and stops what was still running without answering. The owl is heard for 1.9 s,
until it is 40 dB under its peak. Its file runs until it is 60 dB under, which is the 2.3 s
at the top of this page.

### What it answers

A client gets tools only: no resources and no prompts. With the first answer it gets
`instructions`, a few sentences that tell the model to start with `music_guide`. That tool
serves the pages of [skills/](../skills).

- A tool has a `name`, a `title`, a `description` and an `inputSchema`. Its annotations:
  `readOnlyHint` is true for `music_guide`, `find_sounds`, `sound_folders` and
  `describe_sounds`. `destructiveHint` is true for `make_profile`, which deletes what it
  measured, and `bake_game_audio`, which overwrites an earlier bake of the same title.
  `openWorldHint` is true for `fetch_sounds`, which goes to the network. All tools as a
  model is given them, each with its name, description and inputs, come to about 29,600
  characters of JSON. A test keeps them under 30,000.
- An answer has a text first. With `"picture": true` a PNG follows it, as `image/png` in
  base64.
- `isError` is true when a tool did not do what was asked. The text says why and what to
  send instead, so the model can fix it in the next call.
- What code gets as `data` is not sent.

An answer can have the names of your files and folders in it. The server sends it only to
the client. What the client does with it, such as passing it to a model that runs
somewhere else, is up to the client. When `make_profile` is given a folder, it names the
folders in it that hold sound files, up to two levels down. It looks into 400 folders at
most.

### How far a call is

A call sent with a `progressToken` gets progress notifications:

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/progress",
  "params": { "progressToken": "a", "progress": 0.97, "total": 1, "message": "drawing" }
}
```

`progress` goes from 0 to 1, only up, at most four times a second. The client libraries
send the token when you give them a function to receive it. Both libraries drop the
last notification before an answer.

### Cancelling

`notifications/cancelled` with the `requestId` of a call ends the call and what it runs,
and it gets no answer. The client libraries send this when a call is aborted or times out.

A call that already answered that its work goes on (see the next section) is not ended
this way. Stop a piece, sound effect, rehearsal, bake or download with `"stop": true`, and
a folder being read or a profile being measured with `"forget": true`. A trial, a reel and
an instrument always run to the end.

### Calls that take longer than a client waits

A client gives up on a call after a while. Both TypeScript libraries wait 60 seconds. A
long piece, a large folder, an archive or an instrument from a long recording takes
longer. So `make_music`, `make_sound`, `rehearse_game_audio`, `bake_game_audio`,
`try_sounds`, `make_reel`, `make_profile`, `add_sounds`, `fetch_sounds` and
`make_instrument` wait 40 seconds, then answer how far they are while the work goes on:

```
a-long-evening is being made: 90% is done, measuring.
Call make_music again with {"from":"a-long-evening@draft"} and nothing else: that waits for it, and answers with its report. {"from":"a-long-evening","stop":true} ends it.
What was sent is kept as a-long-evening@draft, so that call makes it where the server was ended in between.
```

| The next call                                                                    | What it does                                                                                                                                    |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `{"from": "a-long-evening@draft"}`                                               | Waits up to 40 seconds more, and answers with the report or how far it is. If the server was restarted in between, it makes it again            |
| `{"from": "a-long-evening", "stop": true}`                                       | Stops it. Earlier versions stay as they were, and the draft `a-long-evening@draft` is kept                                                      |
| `{"from": "a-long-evening", "change": {…}}`                                      | Is refused until the first is done: `a-long-evening is being made. Wait for it with {"from":"a-long-evening@draft"}, and then send the change.` |
| `bake_game_audio`, or one of the six after it, with exactly what was sent before | Waits for the rest and answers with the result. Nothing is made, read or fetched twice                                                          |
| `fetch_sounds` as it was sent, with `"stop": true`                               | Stops the download. Nothing of it is kept unless all of it had arrived                                                                          |
| `add_sounds` with that folder and `"forget": true`                               | Stops reading and takes the folder out of the library                                                                                           |
| `make_profile` with that name and `"forget": true`                               | Stops measuring and deletes the profile                                                                                                         |

A rehearsal and a bake are waited for and stopped by the name of the game:
`{"from": "mountain-hut"}` to `bake_game_audio` waits for the bake. What a bake made before
it was stopped stays.

You can call other tools meanwhile, or the same tool for something else. When the client
closes the server, what is being made ends with it. The draft stays, and the next server
makes it by that name.

`read_notes`, `measure_audio` and `make_music` with `"check": true` make no sound, and
answer only when done. Reading the notes of a piece and checking it both listen to its
recordings, and the server keeps what it heard, so the second call is faster.

A command in a terminal waits as long as its work takes and never answers this way. In
code you choose with `waitMs` of [`nodeHost`](./headless.md#the-tools-as-functions).

### Where files go

What is made is kept in `~/live-mix`, or in the folder of `--out`, and every answer has
the full path of each file ([what is kept](./headless.md#what-is-kept-and-where)). A client
starts its servers in a folder of its own choosing, so relative paths mean little here.
Give `--out` a full path, and name files in calls by full path or from `~`.

### Versions of the protocol

| Version                    | How a client begins                                                                                       | What it can ask                                  |
| -------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `2025-06-18`, `2025-11-25` | With `initialize`. An older or unknown version is answered with `2025-11-25`                              | `initialize`, `ping`, `tools/list`, `tools/call` |
| `2026-07-28`               | With nothing. Each request carries its version and the client's capabilities in `_meta`, and stands alone | `server/discover`, `tools/list`, `tools/call`    |

Both are served at once. The Python library and the newer TypeScript library speak
either. The newer TypeScript library speaks `2025-11-25` unless you give it
`{ versionNegotiation: { mode: 'auto' } }`.

A request of the newer version:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "server/discover",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
}
```

### Errors

What a tool cannot do is an answer with `isError`. What the server cannot read is a
protocol error:

| Code   | When                                                                                                                                                           |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| -32700 | A line was not JSON                                                                                                                                            |
| -32600 | It was JSON but no message: no `"jsonrpc": "2.0"`, no method, an id that is neither text nor a whole number, the id of a call still running, a line over 32 MB |
| -32601 | There is no such method                                                                                                                                        |
| -32602 | There is no such tool, or the request has the wrong shape                                                                                                      |
| -32603 | The server itself failed                                                                                                                                       |
| -32022 | The version is not supported. `data` has the `supported` ones and the one `requested`                                                                          |

Each has a message in full sentences. Standard error gets one line for it, without
anything the client sent:

```
kkfonie-studio: a request was not put as it should be (-32602)
```

### Limits

| What                      | Limit                                                                                                                                        |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| One message to the server | 32 MB                                                                                                                                        |
| An answer                 | Far under 10,485,760 bytes, where the clients of both languages close the connection. Sound is never in an answer, only the path of its file |
| Tools in the list         | One page. A request with a `cursor` is refused                                                                                               |
| How long a call waits     | 40 seconds, then the work goes on                                                                                                            |
| Servers at once           | Each client starts its own. They can share an output folder and a library: no name is given twice, and one reads folders at a time           |

Tried with both official client libraries, in TypeScript and Python, on Linux. Not tried:
any other client starting the server, Windows, a client on another computer, and a client
started from a desktop instead of a terminal.

## A server of your own

`serveStdio` serves any choice of the tools, over standard input and output unless you
give it other streams. Save this as `server.ts` where the package is installed. A client
then starts `node` (22.18 or later) with the full path of `server.ts` and of a folder for
what is made:

<!-- example: examples/headless/server.ts -->

```ts
// A server of its own with a choice of the tools: all but those that go to the
// network, and with everything kept in one folder.

import { HEADLESS_TOOLS, TOOL_INSTRUCTIONS } from '@kieranklaassen/kkfonie-studio/headless'
import { nodeHost, serveStdio } from '@kieranklaassen/kkfonie-studio/node'

const [, , out = 'live-mix'] = process.argv
const host = await nodeHost({ out })

// Nothing else may be written to the standard output: it carries the protocol.
await serveStdio({
  tools: HEADLESS_TOOLS.filter(({ reach }) => reach !== 'reach'),
  host,
  instructions: TOOL_INSTRUCTIONS,
  version: '1.0.0',
})
await host.close()
```

| Given to it              | What it is                                                                                                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tools`                  | Any of `HEADLESS_TOOLS`, and tools of your own of the type `HeadlessTool`                                                                         |
| `host`                   | What they run on: [`nodeHost`](./headless.md#the-tools-as-functions)                                                                              |
| `instructions`           | What the client is told once about all of them                                                                                                    |
| `version`                | Told to the client beside the name `kkfonie-studio`                                                                                               |
| `input`, `output`, `log` | As a second argument, together: a byte stream to read, one for the protocol only, and one for a line per error. The standard streams unless given |

The promise it returns settles when the first stream ends. It does not close the host:
that is the last line of the example.
