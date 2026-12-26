#!/usr/bin/env node
/**
 * Syncs public pinned repositories for olly-techie into lib/pinned.json
 * preserving exact pin order.
 *
 * Requires GITHUB_TOKEN (or GH_TOKEN) for GitHub GraphQL pinnedItems.
 * Usage: node scripts/sync-pinned.mjs
 */

import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const OWNER = process.env.GITHUB_OWNER || 'olly-techie'
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN
const OUT_FILE = resolve(dirname(fileURLToPath(import.meta.url)), '../lib/pinned.json')

const QUERY = `
  query ($login: String!) {
    user(login: $login) {
      pinnedItems(first: 6, types: [REPOSITORY]) {
        nodes {
          ... on Repository {
            name
            description
            url
            isPrivate
            stargazerCount
            pushedAt
            primaryLanguage {
              name
            }
          }
        }
      }
    }
  }
`

async function main() {
  if (!TOKEN) {
    console.error('Missing GITHUB_TOKEN or GH_TOKEN. Skipping sync.')
    process.exit(1)
  }

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      Accept: 'application/vnd.github+json',
    },
    body: JSON.stringify({ query: QUERY, variables: { login: OWNER } }),
  })

  if (!res.ok) {
    throw new Error(`GitHub GraphQL error: ${res.status} ${res.statusText}`)
  }

  const payload = await res.json()
  if (payload.errors?.length) {
    throw new Error(`GitHub GraphQL errors: ${payload.errors.map((e) => e.message).join('; ')}`)
  }

  const nodes = payload?.data?.user?.pinnedItems?.nodes
  if (!Array.isArray(nodes)) {
    throw new Error('Unexpected GitHub GraphQL response: missing pinnedItems.nodes')
  }

  // Public repos only, pin order preserved.
  const repos = nodes
    .filter((node) => node && !node.isPrivate && node.name && node.url)
    .map((node) => ({
      name: node.name,
      description: node.description ?? null,
      url: node.url,
      language: node.primaryLanguage?.name ?? null,
      stars: typeof node.stargazerCount === 'number' ? node.stargazerCount : 0,
      pushedAt: node.pushedAt ?? null,
      isPrivate: false,
    }))

  const output = {
    source: 'github-pinned',
    owner: OWNER,
    updatedAt: new Date().toISOString(),
    repos,
  }

  await writeFile(OUT_FILE, `${JSON.stringify(output, null, 2)}\n`, 'utf8')
  console.log(`Synced ${repos.length} public pinned repos for ${OWNER} → ${OUT_FILE}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
