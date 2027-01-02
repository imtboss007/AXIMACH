# AXIMACH Full Manufacturing Icon Source Archive

## Canonical source archive

- File: `assets/AXIMACH_Manufacturing_Icon_Library_v1.zip`
- Exact size: `186486334` bytes (178 MiB)
- SHA-256: `167c435ef271668a8c9e4a1d0a20f791ddffb9e502f8316b04774dfc80e4f452`
- ZIP integrity: passed
- Entries: 1,608
- Contents: 774 WebP, 806 PNG, 23 JPG previews, CSV/JSON metadata, README and TypeScript example.

The 774 WebP image payloads match the canonical 774-item WebP build archive by asset ID and content hash.

## Purpose and separation

This is the complete artwork/source/reference archive. It is **not** a runtime dependency and is not read by `prebuild`, `predev`, the Windows installer or the Android APK.

The offline application uses the separately verified 13 MB WebP build archive:

`assets/AXIMACH_Manufacturing_Icon_Library_WebP_Repo_v1.zip`

Do not replace that build archive with this 178 MiB source archive.

## Why Git LFS

GitHub blocks normal Git files larger than 100 MiB, and the browser's ordinary repository-file upload limit is 25 MiB. Git LFS supports this archive size. GitHub Free includes 10 GiB of LFS storage and bandwidth, subject to the account's remaining quota. Check GitHub Settings → Billing → Usage → Git LFS before pushing. Do not enable or accept paid overage for this task.

The repository `.gitattributes` entry tracks only the full source ZIP using LFS.

## Upload procedure

From a local clone with Git LFS installed, put the original file in `assets/` or pass its path to:

```bash
scripts/add-full-icon-library-lfs.sh /path/to/AXIMACH_Manufacturing_Icon_Library_v1.zip
```

First check the GitHub LFS usage/quota. Only after confirming the included free quota is sufficient and that no paid overage is required, run:

```bash
AXIMACH_CONFIRM_GITHUB_LFS_FREE_QUOTA=yes scripts/add-full-icon-library-lfs.sh /path/to/AXIMACH_Manufacturing_Icon_Library_v1.zip
```

The script checks the branch, exact size and SHA-256, tracks the archive with Git LFS, commits and pushes it to `feat/aximach-creative-technique-intelligence`.

Verify the remote object afterwards:

```bash
git lfs ls-files --long
git show HEAD:assets/AXIMACH_Manufacturing_Icon_Library_v1.zip
```

The `git show` output will be an LFS pointer, not the binary bytes; downloading with Git LFS should materialize the verified archive.

## Current status

**LFS staging prepared; binary transfer not completed from the connected GitHub interface.** Do not mark the source archive as committed until the LFS object is uploaded and verified remotely.
