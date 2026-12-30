# The site

[The public site](https://kieranklaassen.github.io/kkfonie-studio/) has thirty-two lessons on how audio effects and instruments work, a page to play each device, these docs and the API reference. It lives in `site/`, with its own `package.json` and lockfile.

## Run it

You need Node 22, pnpm and Emscripten 4.0.15.

```sh
pnpm install && pnpm build   # in the root: the site uses the built package
cd site
pnpm install
pnpm labs                    # builds the C++ of the lessons
pnpm dev                     # http://localhost:4321/kkfonie-studio/
```

`pnpm labs compression` builds the lab of one lesson.

```sh
pnpm build                   # pages, API reference and search
node scripts/serve.mjs       # the build, as it will be published
bash scripts/check.sh        # everything the workflow checks
bash scripts/lesson.sh <id>  # one lesson
```

## What is where

| Path                             | What it is                                                |
| -------------------------------- | --------------------------------------------------------- |
| `site/src/content/lessons/`      | The lessons, one `.mdx` each                              |
| `site/src/content/settings/`     | The settings each lesson can play                         |
| `site/src/content/families.json` | The order of the lessons                                  |
| `site/labs/`                     | One C++ file per lesson, which runs the engine's own code |
| `site/tests/`                    | Tests of the labs, the shared parts and the built site    |
| `site/src/pages/docs/`           | Shows `docs/*.md` as pages                                |
| `site/src/pages/devices/`        | A page per device, from the package's own descriptions    |

[site/LESSONS.md](../site/LESSONS.md) says how to write a lesson.

## When a change to the engine breaks the site

A lesson compiles the engine's C++, and a test holds each number the lesson states. When you rename something or change a sound, fix it in `site/labs/` and `site/tests/labs/`, and in the text of the lesson if its number moved.

## Publishing

The Site workflow publishes each push to `main` that passes its checks. It needs Settings > Pages > Source set to **GitHub Actions**. For your own domain, set it under Settings > Pages, and the next run builds for it. `SITE_URL` and `SITE_BASE` set the address by hand.
