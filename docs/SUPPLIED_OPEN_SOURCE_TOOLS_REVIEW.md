# Supplied open-source application tools — verification snapshot

Checked against GitHub repository metadata on 7 December 2026. Repository existence and reported SPDX metadata are verified; this is not a full legal opinion or proof that every dependency has compatible commercial terms. Re-check license files, dependency licenses, trademark and hosting requirements before adoption.

| Tool | Repository | Verified license metadata | Status / AXIMACH decision |
|---|---|---|---|
| PocketBase | https://github.com/pocketbase/pocketbase | MIT | Repository is marked archived by GitHub API at verification time. Do not adopt as a new production backend without checking maintenance/fork status and migration risk. |
| Better Auth | https://github.com/better-auth/better-auth | MIT | Active repository. Candidate only if current authentication architecture has a concrete gap; no replacement of existing auth. |
| Umami | https://github.com/umami-software/umami | MIT | Active privacy-first analytics. Optional self-hosted product analytics; require privacy review and explicit event minimization. |
| Coolify | https://github.com/coollabsio/coolify | Apache-2.0 | Active self-hosted deployment platform. Infrastructure option only; not introduced into current hosting pipeline. |
| GlitchTip | https://github.com/glitchtip/glitchtip | License metadata unavailable in API response | Repository verified; license requires manual source-file review before any reuse. Potential self-hosted error monitoring, not installed. |
| Penpot | https://github.com/penpot/penpot | MPL-2.0 | Active open-source design platform. Useful design collaboration/reference; separate product, not an in-app runtime dependency. |
| Documenso | https://github.com/documenso/documenso | AGPL-3.0 | Active open-source document-signing platform. Strong copyleft; evaluate network-use obligations and legal fit before integration. |

No tool above was installed or connected by this change. No existing authentication, analytics, deployment, document-signing or database subsystem was replaced.
